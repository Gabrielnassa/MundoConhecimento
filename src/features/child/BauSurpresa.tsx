import { motion } from 'motion/react';
import { useState } from 'react';
import { EXTRAS } from '@/audio/phrases';
import { amigoSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { BigButton } from '@/components/child/BigButton';
import { AMIGOS } from '@/content/amigos';
import { soltarConfete } from '@/lib/confetti';
import { useApp } from '@/store/appStore';

/**
 * Baú de surpresas do fim da sessão: a criança toca, ele abre com festa e
 * mostra o(s) amigo(s) novo(s) da fazendinha, que dizem o próprio som.
 */
export function BauSurpresa({ ids, onVerAmigos }: { ids: string[]; onVerAmigos: () => void }) {
  const reduced = !!useApp((s) => s.settings?.reducedMotion);
  const [aberto, setAberto] = useState(false);
  const amigos = ids.flatMap((id) => AMIGOS.filter((a) => a.id === id));
  if (!amigos.length) return null;

  const abrir = () => {
    if (aberto) return;
    setAberto(true);
    sfx.play('fanfarra');
    soltarConfete('grande', reduced);
    void voice.sequence([EXTRAS.amigoNovo, ...amigos.map(amigoSpeech)]);
  };

  return (
    <div className="flex flex-col items-center gap-3" data-testid="bau">
      {!aberto ? (
        <motion.button
          key="fechado"
          type="button"
          onClick={abrir}
          aria-label="Abrir o baú de surpresas"
          data-testid="abrir-bau"
          className="borda-crianca flex min-h-24 items-center gap-3 rounded-[2rem] bg-estrela-claro px-6 py-2 shadow-[0_6px_0_0_var(--color-borda)]"
          animate={reduced ? undefined : { rotate: [0, -6, 6, -4, 4, 0] }}
          transition={{ repeat: Infinity, duration: 1.4, repeatDelay: 0.8 }}
        >
          <span className="text-[clamp(2.5rem,8vh,4rem)] leading-none" aria-hidden="true">
            🎁
          </span>
          <span className="text-[1.1em] font-semibold">Toque no baú!</span>
        </motion.button>
      ) : (
        <motion.ul
          key="aberto"
          className="flex flex-wrap justify-center gap-3"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14 }}
          data-testid="amigos-novos"
        >
          {amigos.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => void voice.speak(amigoSpeech(a))}
                className="borda-crianca flex min-h-24 min-w-24 flex-col items-center rounded-[2rem] bg-cartao px-3 py-1"
                aria-label={a.nome}
                data-amigo={a.id}
              >
                <span className="text-[clamp(2.5rem,8vh,4rem)] leading-none" aria-hidden="true">
                  {a.emoji}
                </span>
                <span className="text-[0.85em] font-semibold capitalize">{a.nome}</span>
              </button>
            </li>
          ))}
        </motion.ul>
      )}
      {aberto && (
        <BigButton tom="verde" onClick={onVerAmigos} falar={EXTRAS.meusAmigos}>
          🏡 Meus amigos
        </BigButton>
      )}
    </div>
  );
}
