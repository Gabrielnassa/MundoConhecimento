/**
 * Números do painel do responsável/professor (seção 9.3 do SPEC), calculados
 * a partir das sessões e tentativas. Funções puras, testadas em report.test.ts.
 */
import { isScored, type AttemptResult } from './types';
import type { SkillProgress } from './adaptation';

export type ReportAttempt = {
  skill: string;
  trail: string;
  result: AttemptResult;
  createdAt: string;
  sessionId: string;
  /** Tipos não avaliados ("Fale comigo", memória) contam como atividade, mas não no %. */
  activityType?: string;
};

export type ReportSession = {
  id: string;
  trail: string;
  phaseId: string;
  startedAt: string;
  endedAt: string | null;
  plannedCount: number;
  completedCount: number;
  status: 'em_andamento' | 'concluida' | 'abandonada';
  abandonedAtIndex: number | null;
};

const DAY = 86_400_000;
/** Sessão sem fim registrado conta no máximo 30 min. */
const MAX_OPEN_SESSION_MS = 30 * 60_000;

export function sessionMs(s: Pick<ReportSession, 'startedAt' | 'endedAt'>, now = new Date()): number {
  const start = new Date(s.startedAt).getTime();
  const end = s.endedAt
    ? new Date(s.endedAt).getTime()
    : Math.min(now.getTime(), start + MAX_OPEN_SESSION_MS);
  return Math.max(0, Math.min(end - start, 3 * 60 * 60_000));
}

/** Segunda-feira 00:00 (horário local) da semana da data. */
export function weekStart(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (x.getDay() + 6) % 7; // segunda = 0
  x.setDate(x.getDate() - dow);
  return x;
}

export function minutesByWeek(sessions: ReportSession[], now = new Date(), weeks = 8) {
  const current = weekStart(now);
  const out = Array.from({ length: weeks }, (_, i) => {
    const start = new Date(current);
    start.setDate(start.getDate() - 7 * (weeks - 1 - i));
    return { start, minutes: 0 };
  });
  for (const s of sessions) {
    const t = new Date(s.startedAt);
    const ws = weekStart(t).getTime();
    const bucket = out.find((b) => b.start.getTime() === ws);
    if (bucket) bucket.minutes += sessionMs(s, now) / 60_000;
  }
  return out.map((b) => ({ start: b.start, minutes: Math.round(b.minutes * 10) / 10 }));
}

/** "0 min", "<1 min", "12 min". */
export function fmtMinutes(m: number): string {
  if (m <= 0) return '0 min';
  if (m < 1) return '<1 min';
  return `${Math.round(m)} min`;
}

export const unaidedPct = (results: AttemptResult[]) =>
  results.length ? Math.round((100 * results.filter((r) => r === 'correct').length) / results.length) : null;

export type SkillRow = {
  skill: string;
  trail: string;
  level: number;
  attempts: number;
  /** % sem ajuda nos 10 últimos resultados. */
  recentUnaided: number | null;
  mastered: boolean;
  masteredAt: string | null;
};

export function skillRows(progress: SkillProgress[]): SkillRow[] {
  return progress
    .filter((p) => p.totalAttempts > 0)
    .map((p) => ({
      skill: p.skill,
      trail: '',
      level: p.level,
      attempts: p.totalAttempts,
      recentUnaided: unaidedPct(p.recent),
      mastered: !!p.masteredAt,
      masteredAt: p.masteredAt,
    }));
}

export function buildReport(input: {
  sessions: ReportSession[];
  attempts: ReportAttempt[];
  progress: SkillProgress[];
  now?: Date;
}) {
  const now = input.now ?? new Date();
  const weeks = minutesByWeek(input.sessions, now);
  const scored = input.attempts.filter((a) => isScored(a.activityType));
  const last30 = scored.filter((a) => now.getTime() - new Date(a.createdAt).getTime() <= 30 * DAY);
  const trails = [...new Set(input.attempts.map((a) => a.trail))];
  const byTrail = trails
    .map((trail) => {
      const all = input.attempts.filter((a) => a.trail === trail);
      const rs = all.filter((a) => isScored(a.activityType)).map((a) => a.result);
      return { trail, attempts: all.length, unaided: unaidedPct(rs) ?? 0 };
    })
    .sort((a, b) => b.attempts - a.attempts);
  const skillTrail = new Map(input.attempts.map((a) => [a.skill, a.trail]));
  const skills = skillRows(input.progress)
    .map((s) => ({ ...s, trail: skillTrail.get(s.skill) ?? '' }))
    .sort((a, b) => Number(b.mastered) - Number(a.mastered) || b.attempts - a.attempts);
  const days = new Set(
    input.attempts.map((a) => {
      const d = new Date(a.createdAt);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    }),
  );
  const recentSessions = [...input.sessions]
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, 10)
    .map((s) => {
      const rs = scored.filter((a) => a.sessionId === s.id).map((a) => a.result);
      return { ...s, minutes: sessionMs(s, now) / 60_000, unaided: unaidedPct(rs) };
    });
  return {
    weeks,
    thisWeekMinutes: weeks.at(-1)?.minutes ?? 0,
    lastWeekMinutes: weeks.at(-2)?.minutes ?? 0,
    totalActivities: input.attempts.length,
    unaided30d: unaidedPct(last30.map((a) => a.result)),
    playDays: days.size,
    byTrail,
    skills,
    mastered: skills.filter((s) => s.mastered),
    recentSessions,
  };
}

export type Report = ReturnType<typeof buildReport>;
