/**
 * Monta uma sessão curta (padrão 5 atividades) para uma fase da trilha.
 *
 * - Atividades das habilidades da fase, no nível de suporte atual de cada uma.
 * - Repetição com variação: se a fase tem poucas atividades, elas voltam com
 *   as opções em outra ordem (nunca a mesma duas vezes seguidas).
 * - Revisão espaçada leve: em sessões de 4+ atividades, 1 vaga pode ir para
 *   uma habilidade da mesma trilha com acertos com ajuda recentes.
 * - Fases de vocabulário (atividades com `word`): poucas palavras por sessão,
 *   cada uma na ordem do See and Learn (parear → apontar → falar → ler),
 *   e o resto com uma brincadeira do tema (memória, separar, perguntas).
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
  /** Nível já decidido por habilidade (exercícios de fala: pela prática). */
  levels?: Record<string, SupportLevel>;
  /** Sons em foco escolhidos pela fono: atividades com esses sons vêm primeiro. */
  focus?: string[];
  rng?: Rng;
};

function progressLevel(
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

/** Passos de cada palavra, por nível (sufixo do id gerado por scripts/gerar-nomes.mjs). */
export const PASSOS_PALAVRA: Record<SupportLevel, string[]> = {
  1: ['igual', 'cade', 'fale'],
  2: ['cade', 'fale'],
  3: ['cade', 'fale', 'palavra'],
  4: ['cade', 'palavra', 'fale'],
};

/** Jogos do tema (os da escola: memória e separar), que fecham a sessão de vocabulário. */
const JOGOS = new Set<string>(['memory', 'sort']);

const passoDe = (a: Activity) => a.id.slice(a.id.lastIndexOf('-') + 1);

/** Sessão de vocabulário: poucas palavras em foco, cada uma pelos seus passos. */
function vocabularySession(phaseActs: Activity[], level: SupportLevel, count: number, rng: Rng): Activity[] {
  const words = shuffle([...new Set(phaseActs.flatMap((a) => (a.word ? [a.word] : [])))], rng);
  const steps = PASSOS_PALAVRA[level];
  const k = Math.max(1, Math.min(3, Math.floor((count - 1) / steps.length)));
  const focus = words.slice(0, k);
  const out: Activity[] = [];
  for (const step of steps)
    for (const w of focus) {
      const a = phaseActs.find((x) => x.word === w && passoDe(x) === step);
      if (a && suitable(a, level)) out.push(a);
    }
  // Brincadeiras do tema: um jogo (memória ou separar) sempre que couber,
  // alternado com perguntas; o jogo fica por último, como fechamento.
  const tema = phaseActs.filter((a) => !a.word && suitable(a, level));
  const jogos = shuffle(
    tema.filter((a) => JOGOS.has(a.type)),
    rng,
  );
  const outras = shuffle(
    tema.filter((a) => !JOGOS.has(a.type)),
    rng,
  );
  const extras: Activity[] = [];
  for (let i = 0; i < Math.max(jogos.length, outras.length); i++) {
    if (jogos[i]) extras.push(jogos[i]!);
    if (outras[i]) extras.push(outras[i]!);
  }
  const fill = extras.length
    ? extras
    : shuffle(
        phaseActs.filter((a) => suitable(a, level)),
        rng,
      );
  const vagas = count - out.length;
  const escolhidas: Activity[] = [];
  for (let i = 0; escolhidas.length < vagas && fill.length; i++) escolhidas.push(fill[i % fill.length]!);
  out.push(...escolhidas.reverse());
  return out.slice(0, count);
}

export function buildSession({
  phase,
  trailActivities,
  progress,
  size,
  maxLevel,
  levels = {},
  focus = [],
  rng = Math.random,
}: BuildSessionInput): PlannedActivity[] {
  const n = Math.max(1, Math.min(10, size));
  const levelOf = (p: BuildSessionInput['progress'], skill: string, max: SupportLevel) =>
    levels[skill] ?? progressLevel(p, skill, max);
  let phaseActs = trailActivities.filter((a) => phase.skills.includes(a.skill));
  if (!phaseActs.length) return [];
  // Treino da fono: se a fase tem atividades com os sons em foco, ficam só elas.
  if (focus.length) {
    const comFoco = phaseActs.filter((a) => a.phonemes?.some((f) => focus.includes(f)));
    if (comFoco.length) phaseActs = comFoco;
  }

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
  if (phaseActs.some((a) => a.word)) {
    const level = levelOf(progress, phase.skills[0] ?? '', maxLevel);
    chosen.push(...vocabularySession(phaseActs, level, mainCount, rng));
  }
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
