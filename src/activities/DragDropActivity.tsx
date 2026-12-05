import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { errorStage, nextMissPhrase, resultFor } from '@/engine/feedback';
import { cn } from '@/lib/cn';
import { ActivityFrame } from './ActivityFrame';
import { PointingHand } from './PointingHand';
import { HINT_DELAY_MS, promptPhrase, speakPrompt } from './prompt';
import type { ActivityProps } from './types';

/** Distância extra (px) em volta do alvo em que o objeto "encaixa sozinho". */
const MARGEM_ENCAIXE = 90;

/**
 * Arrastar e encaixar (ex.: "Coloque a fruta na cesta"). Arrastar é OPCIONAL:
 * tocar no objeto certo também o leva até o alvo. Soltar perto do alvo encaixa
 * sozinho; soltar longe só volta para o lugar (não conta como erro).
 */
export function DragDropActivity({
  activity,
  planned,
  onSolved,
  onMiss,
  setReplay,
}: ActivityProps<'drag-drop'>) {
  const reduce = useReducedMotion();
  const answers = useMemo(
    () => (Array.isArray(activity.answer) ? activity.answer : [activity.answer]),
    [activity.answer],
  );
  const [placed, setPlaced] = useState<string[]>([]);
  const [faded, setFaded] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState(0);
  const [glow, setGlow] = useState(false);
  const [pointing, setPointing] = useState(false);
  const [wiggle, setWiggle] = useState<{ id: string; n: number } | null>(null);
  const [delayedHint, setDelayedHint] = useState(false);
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const start = useRef(0);
  const pointer = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);

  useEffect(() => {
    start.current = performance.now();
    setReplay(() => void speakPrompt(activity));
    void speakPrompt(activity);
  }, [activity, setReplay]);

  useEffect(() => {
    if (!planned.delayedHint) return;
    const t = setTimeout(() => setDelayedHint(true), HINT_DELAY_MS);
    return () => clearTimeout(t);
  }, [planned.delayedHint]);

  const remaining = answers.filter((a) => !placed.includes(a) && planned.options.some((o) => o.id === a));

  const choose = useCallback(
    (id: string) => {
      if (placed.includes(id) || faded.has(id)) return;
      if (answers.includes(id)) {
        sfx.play('pop');
        const nextPlaced = [...placed, id];
        setPlaced(nextPlaced);
        const left = answers.filter(
          (a) => !nextPlaced.includes(a) && planned.options.some((o) => o.id === a),
        );
        if (!left.length) {
          voice.stop();
          onSolved({
            result: resultFor(errors, { demonstrated: pointing, waitedForHint: delayedHint && errors === 0 }),
            errors,
            responseTimeMs: performance.now() - start.current,
          });
        }
        return;
      }
      const e = errors + 1;
      const stage = errorStage(e);
      setErrors(e);
      sfx.play('bloop');
      onMiss(stage);
      if (stage === 'retry') {
        setWiggle({ id, n: e });
        void voice.sequence([nextMissPhrase(), promptPhrase(activity)]);
      } else if (stage === 'narrow') {
        setFaded((f) => new Set(f).add(id));
        setGlow(true);
        void voice.speak(FRASES.dicaBrilho);
      } else {
        setFaded(new Set(planned.options.map((o) => o.id).filter((o) => !answers.includes(o))));
        setGlow(true);
        setPointing(true);
        void voice.speak(FRASES.demonstracao);
      }
    },
    [activity, answers, delayedHint, errors, faded, onMiss, onSolved, placed, planned.options, pointing],
  );

  const nearTarget = (x: number, y: number) => {
    const r = targetRef.current?.getBoundingClientRect();
    if (!r) return false;
    return (
      x > r.left - MARGEM_ENCAIXE &&
      x < r.right + MARGEM_ENCAIXE &&
      y > r.top - MARGEM_ENCAIXE &&
      y < r.bottom + MARGEM_ENCAIXE
    );
  };

  const target = activity.target;
  const items = planned.options.filter((o) => !placed.includes(o.id));

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex h-full w-full flex-col items-center justify-between gap-6">
        <div
          ref={targetRef}
          data-testid="alvo"
          className={cn(
            'borda-crianca relative flex min-h-44 w-full max-w-md flex-col items-center justify-center rounded-[2.5rem] border-dashed bg-cartao/80 p-3',
            drag && 'bg-estrela-claro',
          )}
        >
          <Picture src={target.image} className="h-28 w-28 sm:h-32 sm:w-32" />
          <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1">
            {placed.map((id) => {
              const o = planned.options.find((x) => x.id === id);
              return (
                <motion.span
                  key={id}
                  initial={{ scale: 1.6, y: 60 }}
                  animate={{ scale: 1, y: 0 }}
                  className="h-12 w-12"
                >
                  {o?.image && <Picture src={o.image} className="h-full w-full" />}
                </motion.span>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-5" role="group" aria-label="Objetos">
          {items.map((o) => {
            const isNextHint = (glow || delayedHint) && remaining[0] === o.id;
            const dragging = drag?.id === o.id;
            return (
              <div
                key={o.id}
                className={cn('relative', dragging ? 'z-30' : 'transition-transform duration-300')}
                style={
                  dragging ? { transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.08)` } : undefined
                }
              >
                <motion.button
                  key={`${o.id}-${wiggle?.id === o.id ? wiggle.n : 0}`}
                  type="button"
                  data-option={o.id}
                  data-glow={isNextHint || undefined}
                  aria-label={o.text ?? o.id}
                  disabled={faded.has(o.id)}
                  animate={
                    reduce ? undefined : wiggle?.id === o.id ? { x: [0, -10, 10, -6, 6, 0] } : undefined
                  }
                  className={cn(
                    'borda-crianca relative flex h-32 w-32 touch-none items-center justify-center rounded-[2rem] bg-cartao p-3 shadow-[0_6px_0_0_var(--color-borda)] sm:h-36 sm:w-36',
                    faded.has(o.id) && 'opacity-25 shadow-none',
                    isNextHint && 'dica-brilho',
                  )}
                  onPointerDown={(e) => {
                    if (faded.has(o.id)) return;
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    pointer.current = { id: o.id, x: e.clientX, y: e.clientY, moved: false };
                  }}
                  onPointerMove={(e) => {
                    const p = pointer.current;
                    if (!p || p.id !== o.id) return;
                    const dx = e.clientX - p.x;
                    const dy = e.clientY - p.y;
                    if (!p.moved && Math.hypot(dx, dy) < 12) return;
                    p.moved = true;
                    setDrag({ id: o.id, dx, dy });
                  }}
                  onPointerUp={(e) => {
                    const p = pointer.current;
                    pointer.current = null;
                    setDrag(null);
                    if (!p || p.id !== o.id) return;
                    // Toque simples OU soltar perto do alvo = escolher. Soltar longe só volta.
                    if (!p.moved || nearTarget(e.clientX, e.clientY)) choose(o.id);
                  }}
                  onPointerCancel={() => {
                    pointer.current = null;
                    setDrag(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      choose(o.id);
                    }
                  }}
                >
                  {o.image && <Picture src={o.image} className="pointer-events-none h-full w-full" />}
                  {pointing && remaining[0] === o.id && <PointingHand />}
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>
    </ActivityFrame>
  );
}
