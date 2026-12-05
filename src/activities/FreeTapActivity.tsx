import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { ActivityFrame } from './ActivityFrame';
import { speakPrompt } from './prompt';
import type { ActivityProps } from './types';

type Bubble = { id: number; x: number; y: number; img: string };

/**
 * Toque livre (causa e efeito, nível de entrada): tocar em qualquer lugar faz
 * algo divertido aparecer. Serve para aprender a usar a tela. Sempre acerta.
 */
export function FreeTapActivity({ activity, onSolved, setReplay }: ActivityProps<'free-tap'>) {
  const { images, taps } = activity.freeTap;
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const start = useRef(0);
  const done = useRef(false);

  useEffect(() => {
    start.current = performance.now();
    setReplay(() => void speakPrompt(activity));
    void speakPrompt(activity);
  }, [activity, setReplay]);

  const tap = (e: React.PointerEvent<HTMLDivElement>) => {
    if (done.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const id = ++seq.current;
    const img = images[id % images.length] ?? images[0]!;
    setBubbles((b) => [...b.slice(-9), { id, x: e.clientX - r.left, y: e.clientY - r.top, img }]);
    setTimeout(() => setBubbles((b) => b.filter((x) => x.id !== id)), 1500);
    sfx.play(id % 3 === 0 ? 'estrela' : 'pop');
    const n = count + 1;
    setCount(n);
    if (n >= taps) {
      done.current = true;
      void voice
        .speak(FRASES.toqueLivreFim)
        .then(() =>
          onSolved({ result: 'correct', errors: 0, responseTimeMs: performance.now() - start.current }),
        );
    }
  };

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div
        className="borda-crianca relative h-full min-h-72 w-full touch-none overflow-hidden rounded-[2.5rem] border-dashed bg-[radial-gradient(circle,#ffffff_0%,#dceefb_100%)]"
        onPointerDown={tap}
        data-testid="area-toque"
        role="button"
        aria-label="Toque em qualquer lugar"
      >
        {count === 0 && (
          <motion.span
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[3em]"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            aria-hidden="true"
          >
            👆
          </motion.span>
        )}
        <AnimatePresence>
          {bubbles.map((b) => (
            <motion.span
              key={b.id}
              className="pointer-events-none absolute h-24 w-24"
              style={{ left: b.x - 48, top: b.y - 48 }}
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: [0, 1.3, 1], y: -40 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.6 }}
            >
              <Picture src={b.img} className="h-full w-full" />
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </ActivityFrame>
  );
}
