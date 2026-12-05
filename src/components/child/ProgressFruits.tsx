import { motion } from 'motion/react';
import { cn } from '@/lib/cn';

const FRUTAS = ['🍓', '🍊', '🍇', '🍉', '🍎', '🍐', '🍌', '🍒', '🍍', '🥝'];

/**
 * Barra de progresso visual: frutinhas que vão se enchendo (sem números).
 * `ultima`: a última fruta ganha uma bandeirinha 🏁 (aviso de que vai acabar).
 */
export function ProgressFruits({
  total,
  done,
  ultima = false,
  className,
}: {
  total: number;
  done: number;
  ultima?: boolean;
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
      data-ultima={ultima || undefined}
    >
      {Array.from({ length: total }, (_, i) => {
        const cheia = i < done;
        const bandeira = ultima && i === total - 1 && !cheia;
        return (
          <motion.span
            key={`${i}-${cheia}`}
            data-cheia={cheia}
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full border-[3px] text-[1.6rem] sm:h-14 sm:w-14 sm:text-[2rem]',
              'relative',
              cheia ? 'border-borda bg-estrela-claro' : 'border-dashed border-tinta-suave/50 bg-cartao',
              bandeira && 'border-solid border-estrela ring-4 ring-estrela/40',
            )}
            initial={cheia ? { scale: 0.4 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 14 }}
          >
            <span className={cheia || bandeira ? '' : 'opacity-25 grayscale'}>
              {FRUTAS[i % FRUTAS.length]}
            </span>
            {bandeira && (
              <span className="absolute -top-3 -right-2 text-[1.2rem] leading-none" aria-hidden="true">
                🏁
              </span>
            )}
          </motion.span>
        );
      })}
    </div>
  );
}
