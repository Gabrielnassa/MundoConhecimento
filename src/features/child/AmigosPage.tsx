import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { EXTRAS } from '@/audio/phrases';
import { amigoSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { TopBar } from '@/components/child/TopBar';
import { AMIGOS, ESTRELAS_POR_AMIGO, amigosGanhos, faltamParaProximo } from '@/content/amigos';
import { loadCollection } from '@/data/achievements';
import { useApp } from '@/store/appStore';

/**
 * Meus amigos: a fazendinha com os bichos que o baú de surpresas trouxe.
 * Tocar num bicho faz ele pular e dizer o próprio som. Embaixo, as estrelas
 * que faltam para o próximo amigo (sem cadeado: só um "?" esperando).
 */
export function AmigosPage() {
  const navigate = useNavigate();
  const child = useApp((s) => s.child);
  const reduced = !!useApp((s) => s.settings?.reducedMotion);
  const [pulando, setPulando] = useState<{ id: string; n: number } | null>(null);
  const { data } = useQuery({
    queryKey: ['colecao', child?.id],
    queryFn: () => loadCollection(child!.id),
    enabled: !!child,
    staleTime: 0,
  });
  if (!child || !data) return null;

  const ganhos = AMIGOS.slice(0, amigosGanhos(data.stars));
  const faltam = faltamParaProximo(data.stars);
  const cheias = faltam === null ? 0 : ESTRELAS_POR_AMIGO - faltam;

  return (
    <div className="relative flex h-full flex-col bg-[linear-gradient(180deg,#dceefb_0%,#eef7ff_45%,#cfeac1_45%,#b7dea5_100%)]">
      <TopBar
        onListen={() => void voice.speak(ganhos.length ? EXTRAS.toqueAmigo : EXTRAS.maisEstrelas)}
        onHome={() => navigate('/mundo')}
        homeLabel="Voltar ao mundo"
      >
        <h1 className="text-center text-[1.4em] font-semibold">🏡 Meus amigos</h1>
      </TopBar>
      <main
        className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-6 overflow-y-auto p-4"
        data-testid="amigos"
      >
        <span className="pointer-events-none absolute top-24 right-8 text-[3rem]" aria-hidden="true">
          ☀️
        </span>
        <ul className="flex max-w-4xl flex-wrap justify-center gap-4" aria-label="Meus amigos">
          {ganhos.map((a, i) => (
            <li key={a.id}>
              <motion.button
                type="button"
                data-amigo={a.id}
                aria-label={a.nome}
                className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-cartao/80 shadow-[0_6px_0_0_rgba(0,0,0,0.12)]"
                animate={
                  reduced
                    ? undefined
                    : pulando?.id === a.id
                      ? { y: [0, -40, 0, -16, 0], rotate: [0, -8, 8, 0] }
                      : { y: [0, -5, 0] }
                }
                transition={
                  pulando?.id === a.id
                    ? { duration: 0.8 }
                    : { repeat: Infinity, duration: 2.2 + (i % 4) * 0.3, ease: 'easeInOut' }
                }
                key={pulando?.id === a.id ? pulando.n : 0}
                onClick={() => {
                  sfx.play('pop');
                  setPulando((p) => ({ id: a.id, n: (p?.n ?? 0) + 1 }));
                  void voice.speak(amigoSpeech(a));
                }}
              >
                <span className="text-[3.6rem] leading-none" aria-hidden="true">
                  {a.emoji}
                </span>
                <span className="text-[0.8em] font-semibold capitalize">{a.nome}</span>
              </motion.button>
            </li>
          ))}
          {faltam !== null && (
            <li>
              <button
                type="button"
                onClick={() => void voice.speak(EXTRAS.maisEstrelas)}
                aria-label="Próximo amigo"
                className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-dashed border-tinta/30 bg-cartao/50 text-[3rem] font-semibold text-tinta/40"
              >
                ?
              </button>
            </li>
          )}
        </ul>
        {faltam !== null && (
          <div
            className="flex flex-col items-center gap-2 rounded-[2rem] bg-cartao/85 px-5 py-3"
            data-testid="proximo-amigo"
          >
            <p className="text-[1em] font-semibold">Mais estrelas, mais amigos!</p>
            <div className="flex gap-1" aria-label={`${cheias} de ${ESTRELAS_POR_AMIGO} estrelas`}>
              {Array.from({ length: ESTRELAS_POR_AMIGO }, (_, i) => (
                <span key={i} className={i < cheias ? 'text-[1.8rem]' : 'text-[1.8rem] opacity-25 grayscale'}>
                  ⭐
                </span>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
