import { motion } from 'motion/react';

/** Mãozinha animada que aponta a resposta certa (demonstração, 3º erro). */
export function PointingHand() {
  return (
    <motion.span
      className="pointer-events-none absolute -bottom-6 left-1/2 z-10 text-[2.6em] drop-shadow-md"
      initial={{ opacity: 0, y: 40, x: '-50%' }}
      animate={{ opacity: 1, y: [24, 4, 24], x: '-50%' }}
      transition={{ y: { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.3 } }}
      aria-hidden="true"
      data-testid="maozinha"
    >
      👆
    </motion.span>
  );
}
