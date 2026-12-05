import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react';
import { MascotSvg, type MascotMood } from '@/components/pictures/Mascots';
import { cn } from '@/lib/cn';

const ANIM: Record<MascotMood, TargetAndTransition> = {
  // Respiração bem lenta: presente, mas sem distrair durante a pergunta.
  feliz: { y: [0, -4, 0], transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' } },
  // Comemoração: pulinhos e balanço (≤ 1,5 s).
  festa: { y: [0, -28, 0, -18, 0], rotate: [0, -8, 8, -4, 0], transition: { duration: 1.2 } },
  // "Hmm" carinhoso: inclina a cabeça.
  hmm: { rotate: [0, -10, -10, 0], transition: { duration: 1.2 } },
  dormindo: { scale: [1, 1.03, 1], transition: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' } },
};

type Props = {
  id: string;
  mood?: MascotMood;
  className?: string;
  /** chave para reiniciar a animação */ pulse?: number;
};

export function Mascot({ id, mood = 'feliz', className, pulse }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={`${mood}-${pulse ?? 0}`}
      className={cn('pointer-events-none select-none', className)}
      animate={reduce ? undefined : ANIM[mood]}
      aria-hidden="true"
    >
      <MascotSvg id={id} mood={mood} />
    </motion.div>
  );
}
