import { motion } from 'motion/react';
import { cn } from '@/lib/cn';

const FRUTAS = ['🍓', '🍊', '🍇', '🍉', '🍎', '🍐', '🍌', '🍒', '🍍', '🥝'];

/** Barra de progresso visual: frutinhas que vão se enchendo (sem números). */
export function ProgressFruits({
  total,
  done,
  className,
}: {
  total: number;
  done: number;
  className?: string;
}) {
  return (
    <div
      className={cn('flex flex-wrap items-center justify-center gap-1.5 sm:gap-3', className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-label="Progresso da brincadeira"
      data-testid="progresso-frutas"
    >
      {Array.from({ length: total }, (_, i) => {
        const cheia = i < done;
        return (
          <motion.span
            key={`${i}-${cheia}`}
            data-cheia={cheia}
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full border-[3px] text-[1.6rem] sm:h-14 sm:w-14 sm:text-[2rem]',
              cheia ? 'border-borda bg-estrela-claro' : 'border-dashed border-tinta-suave/50 bg-cartao',
            )}
            initial={cheia ? { scale: 0.4 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 14 }}
          >
            <span className={cheia ? '' : 'opacity-25 grayscale'}>{FRUTAS[i % FRUTAS.length]}</span>
          </motion.span>
        );
      })}
    </div>
  );
}
