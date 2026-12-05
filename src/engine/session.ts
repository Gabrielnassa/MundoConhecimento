/**
 * Monta uma sessão curta (padrão 5 atividades) para uma fase da trilha.
 *
 * - Atividades das habilidades da fase, no nível de suporte atual de cada uma.
 * - Repetição com variação: se a fase tem poucas atividades, elas voltam com
 *   as opções em outra ordem (nunca a mesma duas vezes seguidas).
 * - Revisão espaçada leve: em sessões de 4+ atividades, 1 vaga pode ir para
 *   uma habilidade da mesma trilha com acertos com ajuda recentes.
 */
import type { Activity, Phase, SupportLevel } from '@/content/schema';
import { shuffle, type Rng } from '@/lib/random';
import { reviewWeight, type SkillProgress } from './adaptation';
import { clampLevel, prepareOptions } from './support';
import type { PlannedActivity } from './types';

export type BuildSessionInput = {
  phase: Phase;
  /** Todas as atividades da trilha. */
  trailActivities: Activity[];
  progress: Record<string, SkillProgress | undefined>;
  size: number;
  maxLevel: SupportLevel;
  rng?: Rng;
};

function levelOf(
  progress: BuildSessionInput['progress'],
  skill: string,
  maxLevel: SupportLevel,
): SupportLevel {
  return clampLevel(progress[skill]?.level ?? 1, maxLevel);
}

function suitable(a: Activity, level: SupportLevel) {
  return (a.minSupportLevel ?? 1) <= level;
}

function plan(a: Activity, level: SupportLevel, rng: Rng, index: number, review = false): PlannedActivity {
  return {
    key: `${index}-${a.id}`,
    activity: a,
    supportLevel: level,
    options: prepareOptions(a, level, rng),
    delayedHint: level === 1,
    review,
  };
}

/** Escolhe um item com probabilidade proporcional ao peso. */
function weightedPick<T>(items: { item: T; weight: number }[], rng: Rng): T | undefined {
  const total = items.reduce((s, i) => s + i.weight, 0);
  if (total <= 0) return undefined;
  let r = rng() * total;
  for (const i of items) {
    r -= i.weight;
    if (r < 0) return i.item;
  }
  return items[items.length - 1]?.item;
}

export function buildSession({
  phase,
  trailActivities,
  progress,
  size,
  maxLevel,
  rng = Math.random,
}: BuildSessionInput): PlannedActivity[] {
  const n = Math.max(1, Math.min(10, size));
  const phaseActs = trailActivities.filter((a) => phase.skills.includes(a.skill));
  if (!phaseActs.length) return [];

  let pool = phaseActs.filter((a) => suitable(a, levelOf(progress, a.skill, maxLevel)));
  if (!pool.length) pool = phaseActs;

  // Revisão espaçada: habilidades de OUTRAS fases da trilha já praticadas.
  let reviewAct: Activity | undefined;
  if (n >= 4) {
    const candidates = Object.values(progress)
      .filter((p): p is SkillProgress => !!p && !phase.skills.includes(p.skill))
      .map((p) => ({ item: p.skill, weight: reviewWeight(p) }))
      .filter((c) => trailActivities.some((a) => a.skill === c.item));
    const skill = weightedPick(candidates, rng);
    if (skill) {
      const lvl = levelOf(progress, skill, maxLevel);
      const opts = trailActivities.filter((a) => a.skill === skill && suitable(a, lvl));
      reviewAct = shuffle(opts.length ? opts : trailActivities.filter((a) => a.skill === skill), rng)[0];
    }
  }

  const mainCount = reviewAct ? n - 1 : n;
  const chosen: Activity[] = [];
  let bag: Activity[] = [];
  while (chosen.length < mainCount) {
    if (!bag.length) bag = shuffle(pool, rng);
    let next = bag.shift() as Activity;
    // Evita a mesma atividade duas vezes seguidas.
    if (pool.length > 1 && chosen[chosen.length - 1]?.id === next.id) {
      bag.push(next);
      next = bag.shift() as Activity;
    }
    chosen.push(next);
  }

  if (reviewAct) {
    // A revisão entra no meio (nunca como a primeira, que deve ser familiar).
    const pos = Math.min(2, chosen.length);
    chosen.splice(pos, 0, reviewAct);
  }

  return chosen.map((a, i) =>
    plan(a, levelOf(progress, a.skill, maxLevel), rng, i, a === reviewAct && !phase.skills.includes(a.skill)),
  );
}
