import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { nameSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { errorStage, nextMissPhrase, resultFor } from '@/engine/feedback';
import { SORT_ITEMS_BY_LEVEL } from '@/engine/support';
import { cn } from '@/lib/cn';
import { ActivityFrame } from './ActivityFrame';
import { PointingHand } from './PointingHand';
import { HINT_DELAY_MS, promptPhrase } from './prompt';
import type { ActivityProps } from './types';

/**
 * Separar em dois grupos (classificação, como nas caixas de separar da escola):
 * aparece um objeto por vez e a criança toca na cesta do grupo dele.
 * Escada de acolhimento por objeto: 1º erro balança e repete; no 2º só sobra a
 * cesta certa, brilhando, com a mãozinha (com duas cestas, reduzir já é mostrar).
 * Quantidade de objetos por nível.
 */
export function SortActivity({ activity, planned, onSolved, onMiss, setReplay }: ActivityProps<'sort'>) {
  const reduce = useReducedMotion();
  const { groups } = activity.sort;
  const items = useMemo(
    () => activity.sort.items.slice(0, SORT_ITEMS_BY_LEVEL[planned.supportLevel]),
    [activity.sort.items, planned.supportLevel],
  );
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<Record<string, string[]>>({});
  const [miss, setMiss] = useState(0);
  const [wiggle, setWiggle] = useState(0);
  /** Índice do objeto em que a dica por atraso já apareceu. */
  const [hintAt, setHintAt] = useState(-1);
  const totalErrors = useRef(0);
  const demonstrated = useRef(false);
  const waited = useRef(false);
  const start = useRef(0);
  const item = items[index];

  const falarItem = useCallback(
    (i = item) => {
      if (i) void voice.sequence([nameSpeech(i.text), FRASES.separarQualCesta]);
    },
    [item],
  );

  useEffect(() => {
    start.current = performance.now();
    const first = items[0];
    const intro = () =>
      void voice.sequence(
        first ? [promptPhrase(activity), nameSpeech(first.text)] : [promptPhrase(activity)],
      );
    intro();
  }, [activity, items]);

  useEffect(() => {
    setReplay(() => void voice.sequence(item ? [promptPhrase(activity), nameSpeech(item.text)] : []));
  }, [activity, item, setReplay]);

  // Nível 1: se a criança esperar, a cesta certa brilha.
  useEffect(() => {
    if (!planned.delayedHint) return;
    const t = setTimeout(() => {
      setHintAt(index);
      waited.current = true;
    }, HINT_DELAY_MS);
    return () => clearTimeout(t);
  }, [planned.delayedHint, index]);
  const delayedHint = hintAt === index;

  const escolher = useCallback(
    (groupId: string) => {
      if (!item) return;
      if (groupId === item.group) {
        sfx.play('pop');
        setPlaced((p) => ({ ...p, [groupId]: [...(p[groupId] ?? []), item.id] }));
        setMiss(0);
        const next = index + 1;
        setIndex(next);
        if (next >= items.length) {
          voice.stop();
          const errors = Math.min(2, totalErrors.current);
          onSolved({
            result: resultFor(errors, {
              demonstrated: demonstrated.current,
              waitedForHint: waited.current && errors === 0,
            }),
            errors: totalErrors.current,
            responseTimeMs: performance.now() - start.current,
          });
        } else {
          const proximo = items[next];
          if (proximo) void voice.speak(nameSpeech(proximo.text));
        }
        return;
      }
      const e = miss + 1;
      totalErrors.current += 1;
      setMiss(e);
      sfx.play('bloop');
      const stage = errorStage(e);
      onMiss(stage);
      if (stage === 'retry') {
        setWiggle((w) => w + 1);
        void voice.sequence([nextMissPhrase(), nameSpeech(item.text), FRASES.separarQualCesta]);
      } else {
        demonstrated.current = true;
        void voice.speak(FRASES.demonstracao);
      }
    },
    [index, item, items, miss, onMiss, onSolved],
  );

  const glowCerta = miss >= 2 || delayedHint;

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full max-w-3xl flex-col items-center gap-6">
        <div className="flex h-44 items-center justify-center sm:h-52">
          <AnimatePresence mode="wait">
            {item && (
              <motion.button
                type="button"
                key={`${item.id}-${wiggle}`}
                data-testid="objeto-separar"
                data-item={item.id}
                aria-label={item.text}
                onClick={() => falarItem()}
                initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                animate={
                  reduce
                    ? undefined
                    : wiggle
                      ? { x: [0, -10, 10, -6, 6, 0], opacity: 1, scale: 1 }
                      : { scale: 1, opacity: 1 }
                }
                exit={reduce ? undefined : { y: 80, scale: 0.4, opacity: 0 }}
                className="borda-crianca flex h-40 w-40 flex-col items-center justify-center gap-1 rounded-[2rem] bg-cartao p-3 shadow-[0_6px_0_0_var(--color-borda)] sm:h-48 sm:w-48"
              >
                <Picture src={item.image} className="h-full min-h-0 w-full flex-1" />
                <span className="font-titulo text-[0.9em] leading-none font-semibold lowercase">
                  {item.text}
                </span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="grid w-full grid-cols-2 gap-4 sm:gap-6" role="group" aria-label="Cestas">
          {groups.map((g) => {
            const certa = item?.group === g.id;
            const apagada = !!item && !certa && miss >= 2;
            return (
              <button
                key={g.id}
                type="button"
                data-group={g.id}
                data-glow={(certa && glowCerta) || undefined}
                disabled={apagada}
                onClick={() => escolher(g.id)}
                className={cn(
                  'borda-crianca relative flex min-h-44 flex-col items-center justify-start gap-2 rounded-[2.5rem] border-dashed bg-cartao/80 p-3 transition-opacity duration-300',
                  apagada && 'opacity-30',
                  certa && glowCerta && 'dica-brilho',
                )}
              >
                <span className="flex items-center gap-2">
                  <Picture src={g.image} className="h-14 w-14" />
                  <span className="font-titulo text-[1em] font-semibold">{g.label}</span>
                </span>
                <span className="flex flex-wrap justify-center gap-1">
                  {(placed[g.id] ?? []).map((id) => {
                    const it = items.find((x) => x.id === id);
                    return (
                      <motion.span
                        key={id}
                        initial={reduce ? false : { scale: 1.6, y: -60 }}
                        animate={{ scale: 1, y: 0 }}
                        className="h-14 w-14"
                      >
                        {it && <Picture src={it.image} className="h-full w-full" />}
                      </motion.span>
                    );
                  })}
                </span>
                {certa && miss >= 2 && <PointingHand />}
              </button>
            );
          })}
        </div>
      </div>
    </ActivityFrame>
  );
}
