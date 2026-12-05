import { motion } from 'motion/react';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FRASES, numeroFalado } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { cn } from '@/lib/cn';
import { sleep } from '@/lib/random';
import { ActivityFrame } from './ActivityFrame';
import { OptionCard } from './OptionCard';
import { speakPrompt } from './prompt';
import type { ActivityProps } from './types';
import { useChoiceFeedback } from './useChoiceFeedback';

/**
 * Contar e tocar: cada toque num objeto conta em voz alta ("um… dois…"),
 * depois a criança escolhe o número. Também serve para somar (grupos) e
 * tirar (objetos que "vão embora" ficam apagados e não contam).
 */
export function CountTapActivity({
  activity,
  planned,
  onSolved,
  onMiss,
  setReplay,
}: ActivityProps<'count-tap'>) {
  const { quantity, groups, removed = 0, image } = activity.count;
  const countable = quantity - removed;
  // counted[i] = ordem em que o objeto i foi contado (1, 2, 3…)
  const [counted, setCounted] = useState<Record<number, number>>({});
  const [demoCounting, setDemoCounting] = useState(false);
  const nCounted = Object.keys(counted).length;
  const allCounted = nCounted >= countable;
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  /** Demonstração do 3º erro: o app conta junto, objeto por objeto. */
  const demonstrate = useCallback(async () => {
    setDemoCounting(true);
    setCounted({});
    for (let i = 0; i < countable; i++) {
      if (!mounted.current) return;
      setCounted((c) => ({ ...c, [i]: i + 1 }));
      sfx.play('conta');
      await voice.speak(numeroFalado(i + 1));
      await sleep(150);
    }
    setDemoCounting(false);
  }, [countable]);

  const fb = useChoiceFeedback({
    planned,
    onSolved,
    onMiss,
    answer: activity.answer,
    hintEnabled: allCounted,
    onDemonstrate: demonstrate,
  });

  useEffect(() => {
    setReplay(() => void speakPrompt(activity));
    void speakPrompt(activity);
  }, [activity, setReplay]);

  const tapObject = (i: number) => {
    if (i >= countable || counted[i] || demoCounting || fb.solved) return;
    const n = nCounted + 1;
    setCounted((c) => ({ ...c, [i]: n }));
    sfx.play('conta');
    void (async () => {
      await voice.speak(numeroFalado(n));
      if (n === countable) void voice.speak(FRASES.contarAgora);
    })();
  };

  // Índices por grupo (somar) ou um grupo só.
  const groupSizes = useMemo(() => groups ?? [quantity], [groups, quantity]);
  let idx = 0;
  const firstUncounted = Array.from({ length: countable }, (_, i) => i).find((i) => !counted[i]);
  const big = quantity <= 5;

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full flex-col items-center gap-5">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4" data-testid="objetos">
          {groupSizes.map((size, g) => (
            <Fragment key={g}>
              {g > 0 && <span className="px-1 text-[1.6em] font-semibold text-tinta-suave">+</span>}
              <div className="borda-crianca flex max-w-[34rem] flex-wrap justify-center gap-2 rounded-[1.75rem] border-dashed bg-cartao/70 p-2 sm:gap-3 sm:p-3">
                {Array.from({ length: size }, () => {
                  const i = idx++;
                  const gone = i >= countable;
                  const order = counted[i];
                  return (
                    <motion.button
                      key={i}
                      type="button"
                      data-objeto={i}
                      data-contado={order ? true : undefined}
                      aria-label={gone ? 'foi embora' : order ? `contado ${order}` : 'contar'}
                      disabled={gone}
                      onClick={() => tapObject(i)}
                      initial={gone ? { opacity: 1, y: 0 } : false}
                      animate={gone ? { opacity: 0.18, y: -14 } : order ? { scale: [1, 1.2, 1] } : undefined}
                      transition={{ duration: gone ? 1.2 : 0.3, delay: gone ? 0.8 : 0 }}
                      className={cn(
                        'relative flex items-center justify-center rounded-full border-4 border-transparent',
                        big ? 'h-24 w-24 sm:h-28 sm:w-28' : 'h-20 w-20 sm:h-24 sm:w-24',
                        order && 'border-estrela bg-estrela-claro',
                        !order && i === firstUncounted && !fb.solved && 'animate-pulsar',
                      )}
                    >
                      <Picture src={image} className="h-[78%] w-[78%]" />
                      {order && (
                        <span className="absolute -top-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-borda bg-cartao text-[0.8em] font-semibold">
                          {order}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </Fragment>
          ))}
        </div>
        <div
          className={cn(
            'grid w-full max-w-3xl gap-4',
            planned.options.length <= 2
              ? 'grid-cols-2 max-w-md'
              : planned.options.length === 3
                ? 'grid-cols-3 max-w-xl'
                : 'grid-cols-4',
          )}
          role="group"
          aria-label="Números"
        >
          {planned.options.map((o) => (
            <OptionCard
              key={o.id}
              option={o}
              state={fb.stateFor(o.id)}
              onChoose={fb.choose}
              className="min-h-24 aspect-[5/4]"
            />
          ))}
        </div>
      </div>
    </ActivityFrame>
  );
}
