/**
 * Conquistas (seção 7 do SPEC): só positivas, calculadas a partir do que a
 * criança já fez. Nada aqui diminui: uma conquista ganha nunca se perde.
 */
import { CONQUISTAS, type Phrase } from '@/audio/phrases';
import type { ActivityType, Trail } from '@/content/schema';

export type AchievementInput = {
  /** Atividades terminadas (cada uma vale 1 estrela). */
  attempts: { activityId: string; skill: string; createdAt: string }[];
  sessions: { status: string; phaseId: string; trail: string }[];
  /** Ids das figurinhas ganhas. */
  stickers: string[];
  playDays: number;
  trails: Trail[];
  typeOf: (activityId: string) => ActivityType | undefined;
};

export type Achievement = {
  id: string;
  icon: string;
  speak: Phrase;
  earned: (i: AchievementInput) => boolean;
};

const countType = (i: AchievementInput, type: ActivityType) =>
  i.attempts.filter((a) => i.typeOf(a.activityId) === type).length;

export function totalStars(i: Pick<AchievementInput, 'attempts'>): number {
  return i.attempts.length;
}

export function completedTrails(i: AchievementInput): string[] {
  const done = new Set(
    i.sessions.filter((s) => s.status === 'concluida').map((s) => `${s.trail}/${s.phaseId}`),
  );
  return i.trails.filter((t) => t.phases.every((p) => done.has(`${t.id}/${p.id}`))).map((t) => t.id);
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'primeira-estrela',
    icon: '⭐',
    speak: CONQUISTAS.primeiraEstrela,
    earned: (i) => totalStars(i) >= 1,
  },
  {
    id: 'primeira-figurinha',
    icon: '📒',
    speak: CONQUISTAS.primeiraFigurinha,
    earned: (i) => i.stickers.length >= 1,
  },
  {
    id: 'cinco-sessoes',
    icon: '🎈',
    speak: CONQUISTAS.cincoSessoes,
    earned: (i) => i.sessions.filter((s) => s.status === 'concluida').length >= 5,
  },
  {
    id: 'primeiro-tracado',
    icon: '✏️',
    speak: CONQUISTAS.primeiroTracado,
    earned: (i) => countType(i, 'trace') >= 1,
  },
  {
    id: 'contou-ate-10',
    icon: '🔟',
    speak: CONQUISTAS.contouAte10,
    earned: (i) => i.attempts.some((a) => a.skill === 'contar-ate-10'),
  },
  {
    id: 'dez-palavras',
    icon: '📖',
    speak: CONQUISTAS.dezPalavras,
    earned: (i) => countType(i, 'word-read') >= 10,
  },
  {
    id: 'trilha-completa',
    icon: '🏆',
    speak: CONQUISTAS.trilhaCompleta,
    earned: (i) => completedTrails(i).length >= 1,
  },
  { id: 'dez-dias', icon: '📅', speak: CONQUISTAS.dezDias, earned: (i) => i.playDays >= 10 },
  { id: 'cem-estrelas', icon: '🌟', speak: CONQUISTAS.cemEstrelas, earned: (i) => totalStars(i) >= 100 },
];

export function earnedAchievements(i: AchievementInput): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.earned(i));
}

/** Conquistas ganhas que a criança ainda não viu comemoradas. */
export function newAchievements(i: AchievementInput, seen: readonly string[]): Achievement[] {
  return earnedAchievements(i).filter((a) => !seen.includes(a.id));
}
