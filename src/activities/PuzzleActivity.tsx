import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { PUZZLE_PIECES_BY_LEVEL } from '@/engine/support';
import { cn } from '@/lib/cn';
import { shuffle } from '@/lib/random';
import { ActivityFrame } from './ActivityFrame';
import { PointingHand } from './PointingHand';
import { promptPhrase } from './prompt';
import type { ActivityProps } from './types';
import { useDragPiece } from './useDragPiece';
import { usePlacement } from './usePlacement';

type Peca = { id: string; target: string; col: number; row: number };

/** Grade de cada quebra-cabeça: 2 e 3 peças em faixas em pé; 4 peças em 2 × 2. */
const GRADE = { 2: [2, 1], 3: [3, 1], 4: [2, 2] } as const;

/**
 * Uma fatia da figura: a figura inteira, do tamanho do tabuleiro, deslocada
 * dentro de uma janela do tamanho da peça.
 */
function Fatia({ src, cols, rows, col, row }: { src: string; cols: number; rows: number; col: number; row: number }) {
  return (
    <span className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <span
        className="absolute block"
        style={{
          width: `${cols * 100}%`,
          height: `${rows * 100}%`,
          left: `${-col * 100}%`,
          top: `${-row * 100}%`,
        }}
      >
        <Picture src={src} className="h-full w-full" />
      </span>
    </span>
  );
}

/**
 * Quebra-cabeça (estimulação cognitiva: atenção, percepção visual e
 * planejamento): a figura vem cortada em 2, 3 ou 4 peças, conforme o nível.
 * Uma peça por vez; a criança toca no lugar dela no tabuleiro ou arrasta a
 * peça até lá. Nos níveis mais baixos, a figura aparece clarinha no tabuleiro
 * como modelo.
 */
export function PuzzleActivity({ activity, planned, onSolved, onMiss, setReplay }: ActivityProps<'puzzle'>) {
  const reduce = useReducedMotion();
  const { image } = activity.puzzle;
  const n = PUZZLE_PIECES_BY_LEVEL[planned.supportLevel];
  const [cols, rows] = GRADE[n];
  const slots = useMemo(
    () => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, col: i % cols, row: Math.floor(i / cols) })),
    [n, cols],
  );
  const [pecas] = useState<Peca[]>(() => shuffle(slots.map((s) => ({ ...s, target: s.id }))));
  const modelo = planned.supportLevel <= 2 ? 0.3 : planned.supportLevel === 3 ? 0.15 : 0;

  const pedir = useMemo(() => () => [FRASES.quebraCabecaOnde], []);
  const { item, choose, stateFor, wiggle, done } = usePlacement({
    items: pecas,
    targets: slots.map((s) => s.id),
    planned,
    onSolved,
    onMiss,
    ask: pedir,
  });
  const drag = useDragPiece(choose);

  useEffect(() => {
    void voice.sequence([promptPhrase(activity), FRASES.quebraCabecaOnde]);
    setReplay(() => void voice.sequence([promptPhrase(activity), FRASES.quebraCabecaOnde]));
  }, [activity, setReplay]);

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div
        className={cn(
          'flex w-full flex-col items-center justify-center gap-5 landscape:flex-row landscape:gap-10',
          // --tab: lado do tabuleiro; --k: tamanho da peça da vez em relação ao lugar dela.
          '[--k:0.55] [--tab:clamp(12rem,calc(100dvh-24rem),22rem)]',
          'landscape:[--k:0.9] landscape:[--tab:clamp(12rem,calc(100dvh-14rem),22rem)]',
        )}
      >
        {/* Tabuleiro */}
        <div
          className="borda-crianca relative aspect-square shrink-0 overflow-hidden rounded-[1.5rem] bg-cartao"
          style={{ width: 'min(100%, var(--tab))' }}
          data-testid="tabuleiro"
        >
          {modelo > 0 && (
            <span className="pointer-events-none absolute inset-0" style={{ opacity: modelo }}>
              <Picture src={image} className="h-full w-full grayscale" />
            </span>
          )}
          <div
            className="absolute inset-0 grid"
            style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
            role="group"
            aria-label="Lugares das peças"
          >
            {slots.map((s, i) => {
              const st = stateFor(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  data-drop={s.id}
                  data-slot={s.id}
                  data-glow={st.glow || undefined}
                  data-filled={st.filledBy ? true : undefined}
                  aria-label={`Lugar ${i + 1}`}
                  disabled={st.faded || !!st.filledBy}
                  onClick={() => choose(s.id)}
                  className={cn(
                    'relative min-h-16 min-w-16 border-2 border-dashed border-tinta-suave/50 transition-opacity duration-300',
                    st.filledBy && 'border-transparent',
                    st.faded && 'opacity-30',
                    st.glow && 'dica-brilho z-10',
                  )}
                >
                  {st.filledBy && (
                    <motion.span
                      className="absolute inset-0"
                      initial={reduce ? false : { scale: 1.15, opacity: 0.6 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <Fatia src={image} cols={cols} rows={rows} col={s.col} row={s.row} />
                    </motion.span>
                  )}
                  {st.pointing && <PointingHand />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Peça da vez */}
        <div
          className="flex items-center justify-center"
          style={{
            width: `max(4.5rem, calc(var(--tab) / ${cols} * var(--k)))`,
            height: `max(4.5rem, calc(var(--tab) / ${rows} * var(--k)))`,
          }}
        >
          <AnimatePresence mode="wait">
            {item && !done && (
              <motion.div
                key={`${item.id}-${wiggle}`}
                initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                animate={
                  reduce
                    ? undefined
                    : wiggle
                      ? { x: [0, -10, 10, -6, 6, 0], opacity: 1, scale: 1 }
                      : { scale: 1, opacity: 1 }
                }
                exit={reduce ? undefined : { scale: 0.5, opacity: 0 }}
                className={cn('relative h-full w-full', drag.dragging ? 'z-30' : '')}
                style={
                  drag.offset
                    ? { transform: `translate(${drag.offset.dx}px, ${drag.offset.dy}px) scale(1.05)` }
                    : undefined
                }
              >
                <div
                  data-testid="peca"
                  data-piece={item.id}
                  role="img"
                  aria-label="Peça do quebra-cabeça"
                  className="borda-crianca relative h-full w-full touch-none overflow-hidden rounded-[1rem] bg-cartao shadow-[0_6px_0_0_var(--color-borda)]"
                  {...drag.handlers}
                >
                  <Fatia src={image} cols={cols} rows={rows} col={item.col} row={item.row} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </ActivityFrame>
  );
}
