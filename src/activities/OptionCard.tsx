import { motion, useReducedMotion } from 'motion/react';
import type { ActivityOption } from '@/content/schema';
import { Picture } from '@/components/pictures/Picture';
import { cn } from '@/lib/cn';
import { PointingHand } from './PointingHand';
import type { OptionState } from './useChoiceFeedback';

type Props = {
  option: ActivityOption;
  state: OptionState;
  onChoose: (id: string) => void;
  /** Palavra em destaque (leitura global): texto grande, sem imagem. */
  wordOnly?: boolean;
  className?: string;
};

/**
 * Cartão de resposta: grande (mín. 128 px), borda grossa, sem nenhum sinal
 * de "errado". Estados: apagado (2º erro), brilhando (dica), balanço leve
 * (1º erro), pulo + brilho (acerto) e mãozinha apontando (demonstração).
 */
export function OptionCard({ option, state, onChoose, wordOnly, className }: Props) {
  const reduce = useReducedMotion();
  const label = option.speak ?? option.text ?? option.id;
  const animate = state.solved
    ? { y: [0, -26, 0], scale: [1, 1.12, 1] }
    : state.wiggle
      ? { x: [0, -10, 10, -6, 6, 0] }
      : { y: 0, scale: state.faded ? 0.9 : 1, x: 0 };
  return (
    <motion.button
      type="button"
      data-option={option.id}
      data-glow={state.glow || undefined}
      data-faded={state.faded || undefined}
      aria-label={label}
      aria-disabled={state.faded}
      disabled={state.faded}
      key={`${option.id}-${state.wiggle}`}
      onClick={() => onChoose(option.id)}
      animate={reduce ? undefined : animate}
      transition={{ duration: state.solved ? 0.6 : 0.5 }}
      className={cn(
        'borda-crianca relative flex aspect-square min-h-32 w-full flex-col items-center justify-center gap-2 rounded-[2rem] bg-cartao p-3',
        'shadow-[0_6px_0_0_var(--color-borda)] transition-opacity duration-300 active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]',
        state.faded && 'opacity-25 shadow-none',
        state.glow && 'dica-brilho',
        state.solved && 'bg-estrela-claro',
        wordOnly && 'aspect-[4/3]',
        className,
      )}
    >
      {option.image && !wordOnly && (
        <Picture src={option.image} className="h-full max-h-[78%] w-full min-h-0 flex-1" />
      )}
      {option.text && (
        <span
          className={cn(
            'font-titulo font-semibold leading-tight text-tinta',
            wordOnly ? 'text-[1.8em]' : option.image ? 'text-[0.85em]' : 'text-[2.4em]',
          )}
        >
          {option.text}
        </span>
      )}
      {state.solved && (
        <motion.span
          className="pointer-events-none absolute -top-5 -right-3 text-[1.6em]"
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: [0, 1.3, 1], rotate: 0 }}
          aria-hidden="true"
        >
          ✨
        </motion.span>
      )}
      {state.pointing && <PointingHand />}
    </motion.button>
  );
}
