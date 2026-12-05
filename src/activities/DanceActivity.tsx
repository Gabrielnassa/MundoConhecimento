import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { beat } from '@/audio/beat';
import { DANCA } from '@/audio/phrases';
import { voice } from '@/audio/voice';
import { BigButton } from '@/components/child/BigButton';
import { MascotSvg } from '@/components/pictures/Mascots';
import type { DanceMove } from '@/content/schema';
import { DANCE_MOVES_BY_LEVEL } from '@/engine/support';
import { cn } from '@/lib/cn';
import { ActivityFrame } from './ActivityFrame';
import { promptPhrase } from './prompt';
import type { ActivityProps } from './types';

/** Como a Bia mostra cada movimento (repetido no ritmo da batida, 96 bpm). */
const MOVIMENTO: Record<DanceMove, { emoji: string; anim: TargetAndTransition }> = {
  palmas: { emoji: '👏', anim: { scale: [1, 1.08, 1] } },
  bracos: { emoji: '🙌', anim: { y: [0, -18, 0] } },
  pular: { emoji: '🦘', anim: { y: [0, -40, 0] } },
  girar: { emoji: '🌀', anim: { rotate: [0, 360] } },
  pe: { emoji: '🦶', anim: { x: [0, -8, 8, 0] } },
  cabeca: { emoji: '🙆', anim: { rotate: [0, -12, 12, 0] } },
  barriga: { emoji: '💃', anim: { x: [0, -16, 16, 0] } },
};

const BATIDA_S = 0.625;

/**
 * Música e dança (esquema corporal, coordenação, imitação e ritmo): a Bia
 * mostra um movimento por vez, com batida suave; a criança imita e toca em
 * "Eu fiz!". O app não vê a criança: toda tentativa vale e a dança não entra
 * nos percentuais. Sem tempo limite.
 */
export function DanceActivity({ activity, planned, onSolved, setReplay }: ActivityProps<'dance'>) {
  const reduce = useReducedMotion();
  const moves = activity.dance.moves.slice(0, DANCE_MOVES_BY_LEVEL[planned.supportLevel]);
  const [i, setI] = useState(0);
  const start = useRef(0);
  const done = useRef(false);
  const move = moves[i];

  useEffect(() => {
    start.current = performance.now();
    beat.start();
    return () => beat.stop();
  }, []);

  useEffect(() => {
    if (!move) return;
    void voice.sequence(i === 0 ? [promptPhrase(activity), DANCA[move]] : [DANCA[move]]);
    setReplay(() => void voice.speak(DANCA[move]));
  }, [activity, i, move, setReplay]);

  const fiz = () => {
    if (done.current) return;
    const next = i + 1;
    if (next < moves.length) {
      setI(next);
      return;
    }
    done.current = true;
    beat.stop();
    onSolved({ result: 'correct', errors: 0, responseTimeMs: performance.now() - start.current });
  };

  const m = move ? MOVIMENTO[move] : undefined;
  return (
    <ActivityFrame text={move ? DANCA[move].text : activity.prompt.text}>
      <div className="flex w-full flex-col items-center gap-4" data-testid="danca" data-move={move}>
        <div className="flex items-center justify-center gap-4 sm:gap-8">
          <motion.div
            key={`bia-${i}`}
            className="h-[clamp(8rem,26dvh,13rem)] w-[clamp(8rem,26dvh,13rem)]"
            animate={reduce || !m ? undefined : m.anim}
            transition={{ duration: BATIDA_S * 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <MascotSvg id="bia" mood="festa" />
          </motion.div>
          {m && (
            <motion.span
              key={`emoji-${i}`}
              className="text-[clamp(3.5rem,12dvh,6rem)] leading-none"
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              aria-hidden="true"
            >
              {m.emoji}
            </motion.span>
          )}
        </div>

        <ol className="flex gap-3" aria-label={`Movimento ${i + 1} de ${moves.length}`}>
          {moves.map((mv, k) => (
            <li
              key={mv}
              className={cn(
                'h-5 w-5 rounded-full border-4 border-borda',
                k < i ? 'bg-estrela' : k === i ? 'bg-brilho' : 'bg-cartao',
              )}
            />
          ))}
        </ol>

        <BigButton tom="estrela" onClick={fiz} className="min-h-24 px-10 text-[1.2em]" data-testid="eu-fiz">
          <span aria-hidden="true">⭐</span> Eu fiz!
        </BigButton>
      </div>
    </ActivityFrame>
  );
}
