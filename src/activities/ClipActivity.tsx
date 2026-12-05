import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { nameSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { ClothespinSvg } from '@/components/pictures/Clothespin';
import { Picture } from '@/components/pictures/Picture';
import { CLIP_PAIRS_BY_LEVEL } from '@/engine/support';
import { cn } from '@/lib/cn';
import { shuffle } from '@/lib/random';
import { ActivityFrame } from './ActivityFrame';
import { PointingHand } from './PointingHand';
import { promptPhrase } from './prompt';
import type { ActivityProps } from './types';
import { useDragPiece } from './useDragPiece';
import { usePlacement } from './usePlacement';

type Par = ActivityProps<'clip'>['activity']['clip']['pairs'][number];
type Pregador = Par & { target: string };

/**
 * Pregadores (pareamento, como nas salas de AEE com pregadores coloridos):
 * um pregador por vez; a criança toca no cartão que combina com ele (mesma
 * cor, número ↔ quantidade, letra ↔ figura) ou arrasta o pregador até lá.
 * O pregador fica preso na borda do cartão.
 */
export function ClipActivity({ activity, planned, onSolved, onMiss, setReplay }: ActivityProps<'clip'>) {
  const reduce = useReducedMotion();
  const pares = activity.clip.pairs.slice(0, CLIP_PAIRS_BY_LEVEL[planned.supportLevel]);
  const [cartoes] = useState(() => shuffle(pares));
  const [pregadores] = useState<Pregador[]>(() => shuffle(pares.map((p) => ({ ...p, target: p.id }))));

  const pedir = useCallback((p: Pregador) => [nameSpeech(p.name), FRASES.pregadorOnde], []);
  const proximo = useCallback((_: Pregador, next: Pregador | undefined) => {
    if (next) void voice.speak(nameSpeech(next.name));
  }, []);
  const { item, choose, stateFor, wiggle, done } = usePlacement({
    items: pregadores,
    targets: cartoes.map((c) => c.id),
    planned,
    onSolved,
    onMiss,
    ask: pedir,
    onPlaced: proximo,
  });
  const drag = useDragPiece(choose);

  useEffect(() => {
    const primeiro = pregadores[0];
    void voice.sequence(primeiro ? [promptPhrase(activity), nameSpeech(primeiro.name)] : [promptPhrase(activity)]);
  }, [activity, pregadores]);

  useEffect(() => {
    setReplay(() => void voice.sequence(item ? [promptPhrase(activity), nameSpeech(item.name)] : []));
  }, [activity, item, setReplay]);

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full max-w-3xl flex-col items-center gap-6">
        <div className="flex h-36 items-center justify-center sm:h-44">
          <AnimatePresence mode="wait">
            {item && !done && (
              <motion.div
                key={`${item.id}-${wiggle}`}
                initial={reduce ? false : { y: -40, opacity: 0 }}
                animate={
                  reduce
                    ? undefined
                    : wiggle
                      ? { x: [0, -10, 10, -6, 6, 0], opacity: 1, y: 0 }
                      : { y: 0, opacity: 1 }
                }
                exit={reduce ? undefined : { y: 80, opacity: 0, scale: 0.6 }}
                className={cn('h-full', drag.dragging && 'z-30')}
                style={
                  drag.offset
                    ? { transform: `translate(${drag.offset.dx}px, ${drag.offset.dy}px) scale(1.05)` }
                    : undefined
                }
              >
                <button
                  type="button"
                  data-testid="pregador"
                  data-pin={item.id}
                  aria-label={item.name}
                  onClick={() => void voice.speak(nameSpeech(item.name))}
                  className="h-full w-24 touch-none sm:w-28"
                  {...drag.handlers}
                >
                  <ClothespinSvg cor={item.color} label={item.label} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div
          className="grid w-full gap-3 sm:gap-5"
          style={{ gridTemplateColumns: `repeat(${cartoes.length}, minmax(0, 1fr))` }}
          role="group"
          aria-label="Cartões"
        >
          {cartoes.map((c, i) => {
            const st = stateFor(c.id);
            const preso = st.filledBy ? pregadores.find((p) => p.id === st.filledBy) : undefined;
            return (
              <button
                key={c.id}
                type="button"
                data-drop={c.id}
                data-card={c.id}
                data-glow={st.glow || undefined}
                aria-label={`Cartão ${i + 1}`}
                disabled={st.faded || !!st.filledBy}
                onClick={() => choose(c.id)}
                className={cn(
                  'borda-crianca relative mx-auto flex aspect-[4/5] w-full max-w-44 min-w-20 items-center justify-center rounded-[1.5rem] bg-cartao p-3 transition-opacity duration-300',
                  st.faded && 'opacity-30',
                  st.glow && 'dica-brilho',
                  preso && 'opacity-100',
                )}
              >
                <Picture src={c.card} className="h-full w-full" />
                {preso && (
                  <motion.span
                    className="absolute -top-10 left-1/2 h-20 w-10 -translate-x-1/2"
                    initial={reduce ? false : { y: -60, rotate: -20 }}
                    animate={{ y: 0, rotate: 0 }}
                  >
                    <ClothespinSvg cor={preso.color} label={preso.label} />
                  </motion.span>
                )}
                {st.pointing && <PointingHand />}
              </button>
            );
          })}
        </div>
      </div>
    </ActivityFrame>
  );
}
