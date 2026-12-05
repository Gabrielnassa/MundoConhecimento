/**
 * "Uma peça por vez vai para o lugar certo" (quebra-cabeça, pregadores):
 * a criança toca no lugar (ou arrasta a peça até ele). Escada de acolhimento
 * por peça, como nas atividades de escolha:
 *  1º erro: balança, acolhe e pergunta de novo;
 *  2º erro: o lugar tocado apaga e o certo brilha;
 *  3º erro: só o certo fica, com a mãozinha.
 * Nível 1: se a criança esperar, o lugar certo brilha (dica por atraso).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { FRASES, type Phrase } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { errorStage, nextMissPhrase, resultFor } from '@/engine/feedback';
import { HINT_DELAY_MS } from './prompt';
import type { ActivityProps } from './types';

type Spoken = Phrase;

export type PlacementItem = { id: string; target: string };

export type TargetState = { faded: boolean; glow: boolean; pointing: boolean; filledBy?: string };

type Args<T extends PlacementItem> = Pick<ActivityProps, 'planned' | 'onSolved' | 'onMiss'> & {
  items: T[];
  targets: string[];
  /** O que a voz diz para pedir a peça atual de novo (depois do acolhimento). */
  ask: (item: T) => Spoken[];
  /** Depois de encaixar uma peça (antes da próxima). */
  onPlaced?: (item: T, next: T | undefined) => void;
  /** Fala do 1º erro no lugar do acolhimento padrão + `ask`. */
  retry?: (item: T) => Spoken[];
  /** Falso enquanto a atividade ainda está se apresentando (toques e dica por atraso esperam). */
  active?: boolean;
  /**
   * Quando a dica por atraso (nível 1) começa a contar. Padrão: junto com `active`.
   * No esconde-esconde ela só conta depois da pergunta e espera mais.
   */
  hintFrom?: boolean;
  hintDelayMs?: number;
};

/** O último lugar errado tocado (para ele balançar de leve). */
export type MissMark = { target: string; n: number } | null;

export function usePlacement<T extends PlacementItem>({
  items,
  targets,
  planned,
  onSolved,
  onMiss,
  ask,
  onPlaced,
  retry,
  active = true,
  hintFrom,
  hintDelayMs = HINT_DELAY_MS,
}: Args<T>) {
  const hintOn = hintFrom ?? active;
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [miss, setMiss] = useState(0);
  const [faded, setFaded] = useState<Set<string>>(new Set());
  const [wiggle, setWiggle] = useState(0);
  const [hintAt, setHintAt] = useState(-1);
  const [missAt, setMissAt] = useState<MissMark>(null);
  const totalErrors = useRef(0);
  const demonstrated = useRef(false);
  const waited = useRef(false);
  const start = useRef(0);
  const item = items[index];

  // Tempo de resposta conta a partir de quando a criança pode responder.
  useEffect(() => {
    if (active) start.current = performance.now();
  }, [active]);

  useEffect(() => {
    if (!active || !hintOn || !planned.delayedHint || index >= items.length) return;
    const t = setTimeout(() => {
      setHintAt(index);
      waited.current = true;
    }, hintDelayMs);
    return () => clearTimeout(t);
  }, [active, hintOn, hintDelayMs, planned.delayedHint, index, items.length]);

  const choose = useCallback(
    (target: string) => {
      if (!active || !item || faded.has(target) || placed[target]) return;
      if (target === item.target) {
        sfx.play('pop');
        setPlaced((p) => ({ ...p, [target]: item.id }));
        setMiss(0);
        setMissAt(null);
        setFaded(new Set());
        const next = index + 1;
        setIndex(next);
        onPlaced?.(item, items[next]);
        if (next >= items.length) {
          voice.stop();
          const errors = Math.min(2, totalErrors.current);
          onSolved({
            result: resultFor(errors, {
              demonstrated: demonstrated.current,
              waitedForHint: waited.current && totalErrors.current === 0,
            }),
            errors: totalErrors.current,
            responseTimeMs: performance.now() - start.current,
          });
        }
        return;
      }
      const e = miss + 1;
      totalErrors.current += 1;
      setMiss(e);
      setMissAt((m) => ({ target, n: (m?.n ?? 0) + 1 }));
      sfx.play('bloop');
      const stage = errorStage(e);
      onMiss(stage);
      if (stage === 'retry') {
        setWiggle((w) => w + 1);
        void voice.sequence(retry ? retry(item) : [nextMissPhrase(), ...ask(item)]);
      } else if (stage === 'narrow') {
        setFaded((f) => new Set(f).add(target));
        void voice.speak(FRASES.dicaBrilho);
      } else {
        demonstrated.current = true;
        setFaded(new Set(targets.filter((t) => t !== item.target && !placed[t])));
        void voice.speak(FRASES.demonstracao);
      }
    },
    [active, ask, faded, index, item, items, miss, onMiss, onPlaced, onSolved, placed, retry, targets],
  );

  const stateFor = (target: string): TargetState => {
    const certo = item?.target === target;
    return {
      faded: faded.has(target),
      glow: certo && (miss >= 2 || hintAt === index),
      pointing: certo && miss >= 3,
      filledBy: placed[target],
    };
  };

  return { item, index, choose, stateFor, wiggle, missAt, done: index >= items.length };
}
