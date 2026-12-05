import { newSkillProgress } from './adaptation';
import {
  buildReport,
  minutesByWeek,
  sessionMs,
  weekStart,
  type ReportAttempt,
  type ReportSession,
} from './report';

const NOW = new Date(2026, 11, 5, 15, 0); // sábado, 05/12/2026

const sess = (
  id: string,
  start: Date,
  min: number | null,
  over: Partial<ReportSession> = {},
): ReportSession => ({
  id,
  trail: 'numeros',
  phaseId: 'contar-5',
  startedAt: start.toISOString(),
  endedAt: min === null ? null : new Date(start.getTime() + min * 60_000).toISOString(),
  plannedCount: 5,
  completedCount: 5,
  status: 'concluida',
  abandonedAtIndex: null,
  ...over,
});

const att = (
  sessionId: string,
  result: ReportAttempt['result'],
  skill = 'contar-ate-5',
  trail = 'numeros',
): ReportAttempt => ({
  sessionId,
  result,
  skill,
  trail,
  createdAt: new Date(2026, 11, 4, 10).toISOString(),
});

describe('painel de evolução', () => {
  it('semana começa na segunda', () => {
    expect(weekStart(NOW).getDay()).toBe(1);
    expect(weekStart(NOW).getDate()).toBe(30); // 30/11
  });

  it('sessão aberta conta no máximo 30 min', () => {
    expect(sessionMs(sess('a', new Date(2026, 11, 5, 10), null), NOW)).toBe(30 * 60_000);
  });

  it('minutos por semana: 8 semanas, a atual por último', () => {
    const w = minutesByWeek(
      [sess('a', new Date(2026, 11, 1, 9), 12), sess('b', new Date(2026, 10, 25, 9), 7)],
      NOW,
    );
    expect(w).toHaveLength(8);
    expect(w.at(-1)?.minutes).toBe(12);
    expect(w.at(-2)?.minutes).toBe(7);
  });

  it('% sem ajuda, por lugar, habilidades dominadas e sessões recentes', () => {
    const p = {
      ...newSkillProgress('c', 'contar-ate-5'),
      totalAttempts: 4,
      recent: ['correct', 'correct', 'correct', 'correct_with_hint'] as const,
      masteredAt: '2026-12-04T10:00:00Z',
    };
    const r = buildReport({
      now: NOW,
      sessions: [
        sess('s1', new Date(2026, 11, 4, 10), 8),
        sess('s2', new Date(2026, 11, 3, 10), 3, {
          status: 'abandonada',
          completedCount: 2,
          abandonedAtIndex: 2,
        }),
      ],
      attempts: [
        att('s1', 'correct'),
        att('s1', 'correct'),
        att('s1', 'correct_with_hint'),
        att('s1', 'demonstrated'),
        att('s2', 'correct', 'cores', 'primeiros-passos'),
      ],
      progress: [{ ...p, recent: [...p.recent] }],
    });
    expect(r.totalActivities).toBe(5);
    expect(r.unaided30d).toBe(60);
    expect(r.thisWeekMinutes).toBe(11);
    expect(r.byTrail[0]).toEqual({ trail: 'numeros', attempts: 4, unaided: 50 });
    expect(r.mastered.map((s) => s.skill)).toEqual(['contar-ate-5']);
    expect(r.skills[0]?.recentUnaided).toBe(75);
    expect(r.recentSessions[0]?.id).toBe('s1');
    expect(r.recentSessions[1]?.status).toBe('abandonada');
  });

  it('sem dados: tudo zerado, sem divisão por zero', () => {
    const r = buildReport({ sessions: [], attempts: [], progress: [], now: NOW });
    expect(r.unaided30d).toBeNull();
    expect(r.weeks.every((w) => w.minutes === 0)).toBe(true);
  });
});
