import { motion } from 'motion/react';
import { FRASES } from '@/audio/phrases';
import { BigButton } from '@/components/child/BigButton';
import { Mascot } from '@/components/child/Mascot';
import { Picture } from '@/components/pictures/Picture';
import type { Sticker } from '@/content/schema';
import { ACHIEVEMENTS } from '@/engine/achievements';
import { BauSurpresa } from './BauSurpresa';

type Props = {
  stars: number;
  sticker: Sticker | null;
  achievements?: string[];
  /** Amigos novos do baú de surpresas. */
  friends?: string[];
  mascot: string;
  onFriends?: () => void;
  onPlayMore: () => void;
  onRest: () => void;
};

/** Fim de sessão: sempre uma celebração grande. Mostra estrelas e figurinha ganhas. */
export function SessionEnd({
  stars,
  sticker,
  achievements = [],
  friends = [],
  mascot,
  onFriends = () => {},
  onPlayMore,
  onRest,
}: Props) {
  const won = ACHIEVEMENTS.filter((a) => achievements.includes(a.id));
  return (
    <main
      className="flex h-full flex-col items-center justify-center-safe gap-[clamp(0.5rem,2.2vh,1.5rem)] overflow-y-auto p-4 text-center sm:p-6"
      data-testid="fim-sessao"
    >
      {/* Tamanhos pela altura da tela: os botões aparecem sem precisar rolar. */}
      <Mascot
        id={mascot}
        mood="festa"
        className="h-[clamp(4.5rem,20vh,13rem)] w-[clamp(4.5rem,20vh,13rem)] [@media(max-height:420px)]:hidden"
      />
      <h1 className="text-[1.6em] leading-tight font-semibold">Você terminou! Que orgulho!</h1>
      <div className="flex flex-wrap justify-center gap-2" aria-label={`${stars} estrelas`}>
        {Array.from({ length: stars }, (_, i) => (
          <motion.span
            key={i}
            className="text-[clamp(1.6rem,6vh,2.8rem)] leading-none"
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
          className="borda-crianca flex items-center gap-4 rounded-[2rem] bg-estrela-claro px-6 py-2"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15 * stars + 0.2 }}
          data-testid="figurinha-nova"
        >
          <Picture src={sticker.image} className="h-[clamp(3rem,9vh,5rem)] w-[clamp(3rem,9vh,5rem)]" />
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
      {friends.length > 0 && <BauSurpresa ids={friends} onVerAmigos={onFriends} />}
      <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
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
