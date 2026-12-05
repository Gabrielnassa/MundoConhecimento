import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { nameSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { ClothespinSvg } from '@/components/pictures/Clothespin';
import { Picture } from '@/components/pictures/Picture';
import { SIMBOLO_COR } from '@/components/pictures/palette';
import { ShapeSvg } from '@/components/pictures/Shapes';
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

/** Nos cartões de cor, pregador e cartão levam o mesmo desenho (daltonismo). */
const simbolo = (p: Par) => (p.card.startsWith('color:') && !p.label ? SIMBOLO_COR[p.color] : undefined);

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
  const { item, choose, stateFor, wiggle, missAt, done } = usePlacement({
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
    void voice.sequence(
      primeiro ? [promptPhrase(activity), nameSpeech(primeiro.name)] : [promptPhrase(activity)],
    );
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
                key={item.id}
                initial={reduce ? false : { y: -40, opacity: 0 }}
                animate={reduce ? undefined : { y: 0, opacity: 1 }}
                exit={reduce ? undefined : { y: 80, opacity: 0, scale: 0.6 }}
                className={cn('relative h-full', drag.dragging && 'z-30')}
                style={
                  drag.offset
                    ? { transform: `translate(${drag.offset.dx}px, ${drag.offset.dy}px) scale(1.05)` }
                    : undefined
                }
              >
                {/* Halo: este é o pregador da vez. */}
                <span
                  className="absolute inset-x-[-1.25rem] inset-y-[-0.5rem] rounded-[2rem] bg-estrela-claro"
                  aria-hidden="true"
                />
                <button
                  key={wiggle}
                  type="button"
                  data-testid="pregador"
                  data-pin={item.id}
                  aria-label={item.name}
                  onClick={() => void voice.speak(nameSpeech(item.name))}
                  className={cn(
                    'relative h-full w-24 touch-none sm:w-28',
                    wiggle > 0 && !reduce && 'balancar',
                  )}
                  {...drag.handlers}
                >
                  <ClothespinSvg cor={item.color} label={item.label} simbolo={simbolo(item)} />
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
            const tremeu = missAt?.target === c.id;
            const marca = simbolo(c);
            return (
              <button
                key={tremeu ? `${c.id}-${missAt.n}` : c.id}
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
                  tremeu && !reduce && 'balancar',
                )}
              >
                <Picture src={c.card} className="h-full w-full" />
                {marca && (
                  <span
                    className="absolute right-2 bottom-2 h-9 w-9 rounded-xl border-[3px] border-borda bg-white p-1"
                    aria-hidden="true"
                  >
                    <ShapeSvg forma={marca} cor={c.color} traco={8} />
                  </span>
                )}
                {preso && (
                  <motion.span
                    className="absolute -top-10 left-1/2 h-20 w-10 -translate-x-1/2"
                    initial={reduce ? false : { y: -60, rotate: -20 }}
                    animate={{ y: 0, rotate: 0 }}
                  >
                    <ClothespinSvg cor={preso.color} label={preso.label} simbolo={simbolo(preso)} />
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
