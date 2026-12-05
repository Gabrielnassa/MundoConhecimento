/**
 * Regras de feedback (seções 6.2 e 6.3 do SPEC), sem React — fáceis de testar.
 */
import { ACERTO, ERRO_1, fillName, type Phrase } from '@/audio/phrases';
import type { Rng } from '@/lib/random';
import type { AttemptResult, ErrorStage } from './types';

export type Tratamento = 'menino' | 'menina' | 'neutro';

/**
 * Sorteia itens sem repetir o anterior (critério de aceite: nenhuma frase se
 * repete duas vezes seguidas).
 */
export function createPicker<T>(
  items: readonly T[],
  rng: Rng = Math.random,
  same: (a: T, b: T) => boolean = (a, b) => a === b,
) {
  let last: T | undefined;
  return {
    next(pool: readonly T[] = items): T {
      if (!pool.length) throw new Error('createPicker: lista vazia');
      const fresh = last === undefined ? pool : pool.filter((i) => !same(i, last as T));
      const options = fresh.length ? fresh : pool;
      const chosen = options[Math.floor(rng() * options.length)] as T;
      last = chosen;
      return chosen;
    },
    get last() {
      return last;
    },
  };
}

/** Frases que concordam com a criança (ver docs/PLANO.md, pergunta 1). */
export function successPool(tratamento: Tratamento): Phrase[] {
  return ACERTO.filter((p) => {
    if (p.text.includes('esperto')) return tratamento === 'menino';
    if (p.text.includes('esperta')) return tratamento === 'menina';
    return true;
  });
}

// Sorteadores globais: lembram a última frase entre atividades e sessões.
// "Muito bem!" e "Muito bem, {nome}!" soam iguais gravados (sem o nome): contam como a mesma.
const sameSound = (a: Phrase, b: Phrase) => fillName(a.text) === fillName(b.text);
const successPicker = createPicker<Phrase>(ACERTO, Math.random, sameSound);
const missPicker = createPicker<Phrase>(ERRO_1, Math.random, sameSound);

export function nextSuccessPhrase(tratamento: Tratamento = 'neutro'): Phrase {
  return successPicker.next(successPool(tratamento));
}

export function nextMissPhrase(): Phrase {
  return missPicker.next();
}

/** 1º erro: acolhe e repete; 2º: reduz opções e brilha a certa; 3º: demonstra. */
export function errorStage(errors: number): ErrorStage {
  if (errors <= 1) return 'retry';
  if (errors === 2) return 'narrow';
  return 'demonstrate';
}

export function resultFor(
  errors: number,
  opts: { demonstrated?: boolean; waitedForHint?: boolean } = {},
): AttemptResult {
  if (opts.demonstrated || errors >= 3) return 'demonstrated';
  if (errors > 0 || opts.waitedForHint) return 'correct_with_hint';
  return 'correct';
}

/** Celebração maior a cada 3 acertos sem ajuda seguidos. */
export function isStreakCelebration(streak: number): boolean {
  return streak > 0 && streak % 3 === 0;
}
