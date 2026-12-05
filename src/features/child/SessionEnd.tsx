import { motion } from 'motion/react';
import { FRASES } from '@/audio/phrases';
import { BigButton } from '@/components/child/BigButton';
import { Mascot } from '@/components/child/Mascot';
import { Picture } from '@/components/pictures/Picture';
import type { Sticker } from '@/content/schema';
import { ACHIEVEMENTS } from '@/engine/achievements';

type Props = {
  stars: number;
  sticker: Sticker | null;
  achievements?: string[];
  mascot: string;
  onPlayMore: () => void;
  onRest: () => void;
};

/** Fim de sessão: sempre uma celebração grande. Mostra estrelas e figurinha ganhas. */
export function SessionEnd({ stars, sticker, achievements = [], mascot, onPlayMore, onRest }: Props) {
  const won = ACHIEVEMENTS.filter((a) => achievements.includes(a.id));
  return (
    <main
      className="flex h-full flex-col items-center justify-center-safe gap-6 overflow-y-auto p-6 text-center"
      data-testid="fim-sessao"
    >
      <Mascot id={mascot} mood="festa" className="h-40 w-40 sm:h-52 sm:w-52" />
      <h1 className="text-[1.7em] font-semibold">Você terminou! Que orgulho!</h1>
      <div className="flex flex-wrap justify-center gap-2" aria-label={`${stars} estrelas`}>
        {Array.from({ length: stars }, (_, i) => (
          <motion.span
            key={i}
            className="text-[2.4em]"
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.15 * i, type: 'spring', stiffness: 300, damping: 12 }}
          >
            ⭐
          </motion.span>
        ))}
      </div>
      {sticker && (
        <motion.div
          className="borda-crianca flex items-center gap-4 rounded-[2rem] bg-estrela-claro px-6 py-3"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15 * stars + 0.2 }}
          data-testid="figurinha-nova"
        >
          <Picture src={sticker.image} className="h-20 w-20" />
          <span className="text-[1.1em] font-semibold">Figurinha nova: {sticker.name}!</span>
        </motion.div>
      )}
      {won.length > 0 && (
        <motion.ul
          className="flex flex-wrap justify-center gap-3"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15 * stars + 0.5 }}
          data-testid="conquista-nova"
        >
          {won.map((a) => (
            <li key={a.id} className="borda-crianca flex items-center gap-2 rounded-full bg-cartao px-4 py-2">
              <span className="text-[1.5em]" aria-hidden="true">
                {a.icon}
              </span>
              <span className="text-[0.9em] font-semibold">{a.speak.text}</span>
            </li>
          ))}
        </motion.ul>
      )}
      <div className="mt-2 flex flex-wrap justify-center gap-5">
        <BigButton
          tom="verde"
          className="min-w-56 text-[1.2em]"
          onClick={onPlayMore}
          falar={FRASES.jogarMais}
        >
          🔁 Jogar mais
        </BigButton>
        <BigButton tom="azul" className="min-w-56 text-[1.2em]" onClick={onRest} falar={FRASES.descansar}>
          😴 Descansar
        </BigButton>
      </div>
    </main>
  );
}
