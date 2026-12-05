import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { wordSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { errorStage, nextMissPhrase } from '@/engine/feedback';
import { expectedSequence } from '@/engine/support';
import { cn } from '@/lib/cn';
import { ActivityFrame } from './ActivityFrame';
import { PointingHand } from './PointingHand';
import { HINT_DELAY_MS, speakPrompt } from './prompt';
import type { ActivityProps } from './types';

/**
 * Sequência da rotina (ex.: acordar → escovar → café), feita só com TOQUES:
 * a criança toca na cena que vem primeiro, depois na próxima. Cada passo tem
 * a mesma escada de acolhimento das outras atividades.
 */
export function SequenceActivity({
  activity,
  planned,
  onSolved,
  onMiss,
  setReplay,
}: ActivityProps<'sequence'>) {
  const reduce = useReducedMotion();
  const expected = expectedSequence(activity, planned.options);
  const [placed, setPlaced] = useState<string[]>([]);
  const [stepErrors, setStepErrors] = useState(0);
  const [totalErrors, setTotalErrors] = useState(0);
  const [demonstrated, setDemonstrated] = useState(false);
  const [faded, setFaded] = useState<Set<string>>(new Set());
  const [glow, setGlow] = useState(false);
  const [pointing, setPointing] = useState(false);
  const [wiggle, setWiggle] = useState<{ id: string; n: number } | null>(null);
  const [delayedHint, setDelayedHint] = useState(false);
  const [waitedForHint, setWaitedForHint] = useState(false);
  const start = useRef(0);
  const nextId = expected[placed.length];

  useEffect(() => {
    start.current = performance.now();
    setReplay(() => void speakPrompt(activity));
    void speakPrompt(activity);
  }, [activity, setReplay]);

  useEffect(() => {
    if (!planned.delayedHint) return;
    const t = setTimeout(() => setDelayedHint(true), HINT_DELAY_MS);
    return () => clearTimeout(t);
  }, [planned.delayedHint, placed.length]);

  const choose = useCallback(
    (id: string) => {
      if (placed.includes(id) || faded.has(id) || !nextId) return;
      const opt = planned.options.find((o) => o.id === id);
      if (id === nextId) {
        sfx.play('pop');
        const now = [...placed, id];
        setPlaced(now);
        const usedHint = waitedForHint || (delayedHint && stepErrors === 0);
        setWaitedForHint(usedHint);
        setStepErrors(0);
        setFaded(new Set());
        setGlow(false);
        setPointing(false);
        setDelayedHint(false);
        const label = opt?.speak ?? opt?.text ?? '';
        if (now.length >= expected.length) {
          voice.stop();
          onSolved({
            result: demonstrated
              ? 'demonstrated'
              : totalErrors > 0 || usedHint
                ? 'correct_with_hint'
                : 'correct',
            errors: totalErrors,
            responseTimeMs: performance.now() - start.current,
          });
        } else {
          void voice.sequence(label ? [wordSpeech(label), FRASES.sequenciaDepois] : [FRASES.sequenciaDepois]);
        }
        return;
      }
      const e = stepErrors + 1;
      const stage = errorStage(e);
      setStepErrors(e);
      setTotalErrors((t) => t + 1);
      sfx.play('bloop');
      onMiss(stage);
      if (stage === 'retry') {
        setWiggle({ id, n: e + totalErrors });
        void voice.sequence([
          nextMissPhrase(),
          placed.length ? FRASES.sequenciaDepois : FRASES.sequenciaPrimeiro,
        ]);
      } else if (stage === 'narrow') {
        setFaded((f) => new Set(f).add(id));
        setGlow(true);
        void voice.speak(FRASES.dicaBrilho);
      } else {
        setFaded(
          new Set(planned.options.map((o) => o.id).filter((o) => o !== nextId && !placed.includes(o))),
        );
        setGlow(true);
        setPointing(true);
        setDemonstrated(true);
        void voice.speak(FRASES.demonstracao);
      }
    },
    [
      delayedHint,
      demonstrated,
      expected.length,
      faded,
      nextId,
      onMiss,
      onSolved,
      placed,
      planned.options,
      stepErrors,
      totalErrors,
      waitedForHint,
    ],
  );

  const remaining = planned.options.filter((o) => !placed.includes(o.id));

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full flex-col items-center gap-6">
        <ol className="flex items-center justify-center gap-2 sm:gap-3" aria-label="Ordem">
          {expected.map((_, i) => {
            const o = planned.options.find((x) => x.id === placed[i]);
            return (
              <li key={i} className="flex items-center gap-2 sm:gap-3">
                {i > 0 && (
                  <span className="text-[1.4em] text-tinta-suave" aria-hidden="true">
                    ➜
                  </span>
                )}
                <div
                  data-slot={i}
                  className={cn(
                    'borda-crianca relative flex h-28 w-28 flex-col items-center justify-center rounded-[1.75rem] border-dashed bg-cartao/70 sm:h-36 sm:w-36',
                    o && 'border-solid bg-estrela-claro',
                    !o && i === placed.length && 'ring-4 ring-brilho',
                  )}
                >
                  <span className="absolute -top-3 -left-3 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-borda bg-cartao text-[0.8em] font-semibold">
                    {i + 1}
                  </span>
                  {o?.image && (
                    <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="h-[70%] w-[70%]">
                      <Picture src={o.image} className="h-full w-full" />
                    </motion.span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <div className="flex flex-wrap justify-center gap-5" role="group" aria-label="Cenas">
          {remaining.map((o) => {
            const hint = (glow || delayedHint) && o.id === nextId;
            return (
              <motion.button
                key={`${o.id}-${wiggle?.id === o.id ? wiggle.n : 0}`}
                type="button"
                data-option={o.id}
                data-glow={hint || undefined}
                aria-label={o.text ?? o.id}
                disabled={faded.has(o.id)}
                onClick={() => choose(o.id)}
                animate={reduce ? undefined : wiggle?.id === o.id ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
                className={cn(
                  'borda-crianca relative flex h-36 w-36 flex-col items-center justify-center gap-1 rounded-[2rem] bg-cartao p-3 shadow-[0_6px_0_0_var(--color-borda)] active:translate-y-1 sm:h-40 sm:w-40',
                  faded.has(o.id) && 'opacity-25 shadow-none',
                  hint && 'dica-brilho',
                )}
              >
                {o.image && <Picture src={o.image} className="h-[64%] w-[64%]" />}
                {o.text && <span className="text-[0.8em] leading-tight font-semibold">{o.text}</span>}
                {pointing && o.id === nextId && <PointingHand />}
              </motion.button>
            );
          })}
        </div>
      </div>
    </ActivityFrame>
  );
}
