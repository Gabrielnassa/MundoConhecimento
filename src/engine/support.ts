/**
 * Níveis de suporte (seção 6.4 do SPEC):
 *   1 = 2 opções + dica visual (a certa brilha se a criança esperar)
 *   2 = 2 opções
 *   3 = 3 opções
 *   4 = 4 opções
 * O adulto pode limitar o número máximo de opções (2/3/4), o que limita o nível.
 */
import type { Activity, ActivityOption, SupportLevel } from '@/content/schema';
import { shuffle, type Rng } from '@/lib/random';

export const OPTIONS_BY_LEVEL: Record<SupportLevel, number> = { 1: 2, 2: 2, 3: 3, 4: 4 };

/** Maior nível permitido pelo limite de opções escolhido pelo adulto. */
export function maxLevelFor(maxOptions: 2 | 3 | 4): SupportLevel {
  return maxOptions === 2 ? 2 : maxOptions === 3 ? 3 : 4;
}

export function clampLevel(level: number, maxLevel: SupportLevel): SupportLevel {
  return Math.max(1, Math.min(maxLevel, Math.round(level))) as SupportLevel;
}

function answerIds(activity: Activity): string[] {
  if (activity.answer === undefined) return [];
  return Array.isArray(activity.answer) ? activity.answer : [activity.answer];
}

/**
 * Escolhe as opções a mostrar. A(s) resposta(s) sempre ficam; os distratores
 * são os primeiros da lista do JSON (quem escreve o conteúdo coloca o
 * distrator mais fácil de diferenciar primeiro). Depois embaralha.
 */
export function prepareOptions(
  activity: Activity,
  level: SupportLevel,
  rng: Rng = Math.random,
): ActivityOption[] {
  if (!('options' in activity) || !activity.options) return [];
  const all = activity.options;
  const answers = answerIds(activity);

  if (activity.type === 'sequence') {
    // Níveis 1–2: só as 2 primeiras cenas (a ordem continua fazendo sentido).
    const keep = level <= 2 ? answers.slice(0, 2) : answers;
    return shuffle(
      all.filter((o) => keep.includes(o.id)),
      rng,
    );
  }

  const correct = all.filter((o) => answers.includes(o.id));
  const distractors = all.filter((o) => !answers.includes(o.id));

  if (activity.type === 'drag-drop') {
    const nDistractors = level <= 2 ? 1 : level === 3 ? 2 : distractors.length;
    return shuffle([...correct, ...distractors.slice(0, nDistractors)], rng);
  }

  const total = Math.min(all.length, OPTIONS_BY_LEVEL[level]);
  const nDistractors = Math.max(1, total - correct.length);
  return shuffle([...correct, ...distractors.slice(0, nDistractors)], rng);
}

/** Respostas da sequência válidas para as opções mostradas. */
export function expectedSequence(activity: Activity, options: ActivityOption[]): string[] {
  const ids = new Set(options.map((o) => o.id));
  return answerIds(activity).filter((a) => ids.has(a));
}

/** Separar em grupos: quantos objetos por nível (pares, para os dois grupos aparecerem igual). */
export const SORT_ITEMS_BY_LEVEL: Record<SupportLevel, number> = { 1: 2, 2: 2, 3: 4, 4: 6 };

/** Jogo da memória: quantos pares por nível. */
export const MEMORY_PAIRS_BY_LEVEL: Record<SupportLevel, number> = { 1: 2, 2: 2, 3: 3, 4: 4 };

/** Esquema corporal: quantas partes ficam "tocáveis" (marcadas) por nível; 0 = todas, sem marca. */
export const BODY_TARGETS_BY_LEVEL: Record<SupportLevel, number> = { 1: 2, 2: 2, 3: 3, 4: 0 };

/** Quebra-cabeça: em quantas peças a figura é cortada. */
export const PUZZLE_PIECES_BY_LEVEL: Record<SupportLevel, 2 | 3 | 4> = { 1: 2, 2: 2, 3: 3, 4: 4 };

/** Esconde-esconde: quantos copos; no nível 4 dois copos trocam de lugar devagar (uma vez). */
export const HIDE_COVERS_BY_LEVEL: Record<SupportLevel, number> = { 1: 2, 2: 2, 3: 3, 4: 3 };
export const HIDE_SWAP_BY_LEVEL: Record<SupportLevel, boolean> = { 1: false, 2: false, 3: false, 4: true };

/** Pregadores: quantos pares (pregador + cartão) por nível. */
export const CLIP_PAIRS_BY_LEVEL: Record<SupportLevel, number> = { 1: 2, 2: 2, 3: 3, 4: 4 };

/** Música e dança: quantos movimentos por nível. */
export const DANCE_MOVES_BY_LEVEL: Record<SupportLevel, number> = { 1: 2, 2: 2, 3: 3, 4: 4 };

/** Vista-se: quantas peças aparecem para escolher de cada vez (0 = todas as que faltam). */
export const DRESS_CHOICES_BY_LEVEL: Record<SupportLevel, number> = { 1: 2, 2: 2, 3: 3, 4: 0 };

/** Boca esperta: quantos movimentos da boca em sequência. */
export const MOUTH_MOVES_BY_LEVEL: Record<SupportLevel, number> = { 1: 1, 2: 2, 3: 3, 4: 3 };
