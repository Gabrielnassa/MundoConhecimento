/**
 * Adaptação da dificuldade (seção 6.4 do SPEC). Documentado em docs/adaptacao.md.
 *
 * Por habilidade:
 *  - SOBE um nível após 4 acertos sem ajuda nas últimas 5 tentativas no nível atual;
 *  - DESCE um nível após 3 acertos com ajuda seguidos;
 *  - DOMINADA quando, em pelo menos 3 sessões diferentes, teve 80%+ de acertos
 *    sem ajuda (contando sessões com 2 ou mais tentativas da habilidade);
 *  - REVISÃO ESPAÇADA: habilidades com acertos com ajuda recentes ganham peso e
 *    voltam com mais frequência nas próximas sessões.
 */
import type { SupportLevel } from '@/content/schema';
import { clampLevel } from './support';
import type { AttemptResult } from './types';

export const RULES = {
  windowSize: 5,
  levelUpCorrect: 4,
  levelDownAidedStreak: 3,
  masteryRate: 0.8,
  masteryMinAttemptsPerSession: 2,
  masterySessions: 3,
  recentSize: 10,
} as const;

export type SkillProgress = {
  childId: string;
  skill: string;
  level: SupportLevel;
  /** Resultados no nível atual (máx. 5, o mais novo no fim). */
  window: AttemptResult[];
  /** Acertos com ajuda seguidos. */
  aidedStreak: number;
  /** Últimos 10 resultados (qualquer nível), para a revisão espaçada. */
  recent: AttemptResult[];
  /** Sessões em que teve 80%+ sem ajuda. */
  masterySessionIds: string[];
  masteredAt: string | null;
  totalAttempts: number;
  totalUnaided: number;
  updatedAt: string;
  synced?: 0 | 1;
};

export type LevelChange = 'up' | 'down' | null;

export function newSkillProgress(childId: string, skill: string, now = new Date()): SkillProgress {
  return {
    childId,
    skill,
    level: 1,
    window: [],
    aidedStreak: 0,
    recent: [],
    masterySessionIds: [],
    masteredAt: null,
    totalAttempts: 0,
    totalUnaided: 0,
    updatedAt: now.toISOString(),
  };
}

/** Aplica o resultado de uma tentativa. Função pura: devolve um novo objeto. */
export function applyAttempt(
  prev: SkillProgress,
  result: AttemptResult,
  maxLevel: SupportLevel,
  now = new Date(),
): { progress: SkillProgress; change: LevelChange } {
  const unaided = result === 'correct';
  let level = clampLevel(prev.level, maxLevel);
  let window = [...prev.window, result].slice(-RULES.windowSize);
  let aidedStreak = unaided ? 0 : prev.aidedStreak + 1;
  let change: LevelChange = null;

  const correctInWindow = window.filter((r) => r === 'correct').length;
  if (correctInWindow >= RULES.levelUpCorrect && level < maxLevel) {
    level = (level + 1) as SupportLevel;
    change = 'up';
  } else if (aidedStreak >= RULES.levelDownAidedStreak && level > 1) {
    level = (level - 1) as SupportLevel;
    change = 'down';
  }
  if (change) {
    window = [];
    aidedStreak = 0;
  }

  return {
    change,
    progress: {
      ...prev,
      level,
      window,
      aidedStreak,
      recent: [...prev.recent, result].slice(-RULES.recentSize),
      totalAttempts: prev.totalAttempts + 1,
      totalUnaided: prev.totalUnaided + (unaided ? 1 : 0),
      updatedAt: now.toISOString(),
      synced: 0,
    },
  };
}

/** No fim de cada sessão: verifica o critério de habilidade dominada. */
export function closeSession(
  prev: SkillProgress,
  sessionId: string,
  sessionResults: AttemptResult[],
  now = new Date(),
): SkillProgress {
  if (sessionResults.length < RULES.masteryMinAttemptsPerSession) return prev;
  const rate = sessionResults.filter((r) => r === 'correct').length / sessionResults.length;
  if (rate < RULES.masteryRate || prev.masterySessionIds.includes(sessionId)) return prev;
  const masterySessionIds = [...prev.masterySessionIds, sessionId];
  const masteredAt =
    prev.masteredAt ?? (masterySessionIds.length >= RULES.masterySessions ? now.toISOString() : null);
  return { ...prev, masterySessionIds, masteredAt, updatedAt: now.toISOString(), synced: 0 };
}

/** Peso para a revisão espaçada: nº de acertos com ajuda entre os 10 últimos. */
export function reviewWeight(p: SkillProgress): number {
  return p.recent.filter((r) => r !== 'correct').length;
}

export function isMastered(p: SkillProgress | undefined): boolean {
  return !!p?.masteredAt;
}
