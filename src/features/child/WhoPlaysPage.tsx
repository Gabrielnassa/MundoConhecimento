import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { unlockAudio } from '@/audio/context';
import { FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { Avatar } from '@/components/child/Avatar';
import { Mascot } from '@/components/child/Mascot';
import { TopBar } from '@/components/child/TopBar';
import { repo } from '@/data/repo';
import type { Child } from '@/data/types';
import { useApp } from '@/store/appStore';
import { ChildArea } from './ChildLayout';

/**
 * "Quem vai jogar?": a criança entra tocando no próprio avatar (não precisa
 * ler). O primeiro toque também desbloqueia o áudio do navegador.
 */
export function WhoPlaysPage() {
  const navigate = useNavigate();
  const { data: children, isLoading } = useQuery({
    queryKey: ['children'],
    queryFn: () => repo.listChildren(),
  });

  const choose = async (child: Child) => {
    await unlockAudio();
    sfx.play('pop');
    const settings = await repo.getSettings(child.id);
    useApp.getState().selectChild(child, settings);
    void voice.speak(FRASES.oiCrianca);
    navigate('/mundo');
  };

  const adultButton = (
    <button
      type="button"
      onClick={() => navigate('/adulto')}
      className="rounded-full border-2 border-tinta-suave/40 bg-cartao px-4 py-2 font-sans text-base font-bold text-tinta-suave"
    >
      🔒 Área do adulto
    </button>
  );

  if (isLoading) return null;

  return (
    <ChildArea>
      <div className="flex h-full flex-col">
        <TopBar
          onListen={() => void voice.speak(children?.length ? FRASES.quemVaiJogar : FRASES.semCriancas)}
        >
          <div className="flex justify-end">{adultButton}</div>
        </TopBar>
        {!children?.length ? (
          <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
            <Mascot id="leo" className="h-48 w-48" />
            <h1 className="text-[1.6em] font-semibold">Oi! Chame um adulto para começar.</h1>
            <p className="max-w-md font-sans text-lg text-tinta-suave">
              O adulto cria o perfil da criança na área do adulto. Leva menos de 1 minuto.
            </p>
            <button
              type="button"
              onClick={() => navigate('/adulto/crianca/nova')}
              className="borda-crianca rounded-bolha bg-estrela-claro px-8 py-4 text-[1em] font-semibold shadow-[0_6px_0_0_var(--color-borda)]"
            >
              Sou adulto: começar
            </button>
          </main>
        ) : (
          <main className="flex flex-1 flex-col items-center justify-center-safe gap-8 overflow-y-auto p-6">
            <h1 className="text-[1.6em] font-semibold">Quem vai jogar?</h1>
            <ul className="flex max-w-5xl flex-wrap justify-center gap-6 sm:gap-10">
              {children.map((c, i) => (
                <motion.li
                  key={c.id}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <button
                    type="button"
                    data-testid={`crianca-${c.nickname}`}
                    onClick={() => void choose(c)}
                    className="flex flex-col items-center gap-2 rounded-[2rem] p-2 active:scale-95"
                  >
                    <Avatar
                      id={c.avatar}
                      className="h-32 w-32 shadow-[0_6px_0_0_var(--color-borda)] sm:h-40 sm:w-40"
                    />
                    <span className="text-[1.1em] font-semibold">{c.nickname}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </main>
        )}
      </div>
    </ChildArea>
  );
}
