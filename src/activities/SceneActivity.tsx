import { motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';
import { storySpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { SceneBackground } from '@/components/pictures/SceneBackground';
import { cn } from '@/lib/cn';
import { ActivityFrame } from './ActivityFrame';
import { PointingHand } from './PointingHand';
import { promptPhrase } from './prompt';
import type { ActivityProps } from './types';
import { useChoiceFeedback } from './useChoiceFeedback';

/** Onde cada figura fica na página (centro, em % da cena), sem se encostar. */
const LUGARES: [number, number][] = [
  [18, 70],
  [42, 80],
  [66, 68],
  [86, 82],
];

/**
 * Livrinho (nomeação de figuras em livros, leitura compartilhada): uma página
 * com uma cena e uma frase. A voz lê a frase e pergunta "Cadê o pato?"; a
 * criança toca na figura. Mesma escada de acolhimento das atividades de escolha.
 */
export function SceneActivity({ activity, planned, onSolved, onMiss, setReplay }: ActivityProps<'scene'>) {
  const reduce = useReducedMotion();
  const fb = useChoiceFeedback({ planned, onSolved, onMiss, answer: activity.answer });
  const { background, story, page } = activity.scene;

  useEffect(() => {
    const ler = () => void voice.sequence([storySpeech(activity), promptPhrase(activity)]);
    setReplay(ler);
    ler();
  }, [activity, setReplay]);

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div
        className="borda-crianca flex w-full flex-col overflow-hidden rounded-[1.5rem] bg-cartao shadow-[6px_6px_0_0_var(--color-borda)]"
        style={{ maxWidth: 'min(40rem, calc((100dvh - 20rem) * 4 / 3))', minWidth: 'min(100%, 20rem)' }}
        data-testid="livrinho"
      >
        <div className="relative aspect-[4/3] w-full" role="group" aria-label="Figuras da página">
          <SceneBackground kind={background} />
          {planned.options.map((o, i) => {
            const st = fb.stateFor(o.id);
            const [x, y] = LUGARES[i] ?? [50, 70];
            return (
              <motion.button
                key={`${o.id}-${st.wiggle}`}
                type="button"
                data-option={o.id}
                data-glow={st.glow || undefined}
                aria-label={o.text ?? o.id}
                disabled={st.faded}
                onClick={() => fb.choose(o.id)}
                animate={
                  reduce
                    ? undefined
                    : st.solved
                      ? { y: [0, -24, 0], scale: [1, 1.15, 1] }
                      : st.wiggle
                        ? { x: [0, -10, 10, -6, 6, 0] }
                        : undefined
                }
                className={cn(
                  'absolute flex aspect-square w-[21%] min-w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/75 p-1 transition-opacity duration-300',
                  st.faded && 'opacity-20',
                  st.glow && 'dica-brilho',
                  st.solved && 'bg-estrela-claro',
                )}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                {o.image && <Picture src={o.image} className="h-full w-full" />}
                {st.pointing && <PointingHand />}
              </motion.button>
            );
          })}
        </div>
        <div className="flex items-end justify-between gap-3 border-t-4 border-borda px-4 py-3">
          <p className="font-titulo text-[1.15em] leading-snug font-semibold" data-testid="historia">
            {story}
          </p>
          {page && (
            <span className="shrink-0 text-[0.8em] text-tinta-suave" aria-hidden="true">
              {page}
            </span>
          )}
        </div>
      </div>
    </ActivityFrame>
  );
}
