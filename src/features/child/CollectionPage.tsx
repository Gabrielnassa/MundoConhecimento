import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { COLECAO, FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { stickerSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { TopBar } from '@/components/child/TopBar';
import { MascotSvg } from '@/components/pictures/Mascots';
import { Picture } from '@/components/pictures/Picture';
import { TRAILS } from '@/content';
import { TRAIL_BG } from '@/content/trailColors';
import { loadCollection } from '@/data/achievements';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';

/**
 * Minha coleção: álbum de figurinhas por lugar (ganhas coloridas, as outras só
 * o contorno, sem cadeado), total de estrelas e conquistas ganhas.
 */
export function CollectionPage() {
  const navigate = useNavigate();
  const child = useApp((s) => s.child);
  const { data } = useQuery({
    queryKey: ['colecao', child?.id],
    queryFn: () => loadCollection(child!.id),
    enabled: !!child,
    staleTime: 0,
  });
  if (!child || !data) return null;

  return (
    <div className="flex h-full flex-col">
      <TopBar onListen={() => void voice.speak(FRASES.minhaColecao)} onHome={() => navigate('/mundo')} />
      <main
        className="flex min-h-0 flex-1 flex-col items-center gap-6 overflow-y-auto px-4 pb-8"
        data-testid="colecao"
      >
        <h1 className="text-[1.5em] font-semibold">📒 Minha coleção</h1>

        <button
          type="button"
          onClick={() => {
            sfx.play('estrela');
            void voice.speak(COLECAO.minhasEstrelas);
          }}
          className="borda-crianca flex min-h-20 items-center gap-3 rounded-full bg-estrela-claro px-8 py-2 text-[1.4em] font-semibold"
          data-testid="total-estrelas"
          aria-label={`${data.stars} estrelas`}
        >
          <span className="text-[1.4em]" aria-hidden="true">
            ⭐
          </span>
          {data.stars}
        </button>

        {data.achievements.length > 0 && (
          <section className="w-full max-w-4xl" aria-label="Conquistas">
            <ul className="flex flex-wrap justify-center gap-4">
              {data.achievements.map((a, i) => (
                <motion.li
                  key={a.id}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <button
                    type="button"
                    data-conquista={a.id}
                    onClick={() => {
                      sfx.play('pop');
                      void voice.speak(a.speak);
                    }}
                    className="borda-crianca flex w-40 flex-col items-center gap-1 rounded-[1.75rem] bg-cartao p-3 shadow-[0_5px_0_0_var(--color-borda)] active:translate-y-1"
                  >
                    <span className="text-[2.2em]" aria-hidden="true">
                      {a.icon}
                    </span>
                    <span className="text-[0.75em] leading-tight font-semibold">{a.speak.text}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </section>
        )}

        {TRAILS.map((t) => (
          <section
            key={t.id}
            className={cn('borda-crianca w-full max-w-4xl rounded-[2rem] p-4', TRAIL_BG[t.color])}
            aria-label={t.name}
          >
            <h2 className="mb-3 flex items-center gap-3 text-[1.1em] font-semibold">
              <span className="h-14 w-14">
                <MascotSvg id={t.mascot} />
              </span>
              {t.name}
            </h2>
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {t.phases.map((p) => {
                const has = data.stickers.has(p.sticker.id);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      data-figurinha={p.sticker.id}
                      data-ganhou={has || undefined}
                      onClick={() => {
                        sfx.play('pop');
                        void voice.speak(has ? stickerSpeech(p.sticker) : COLECAO.brinqueParaGanhar);
                      }}
                      aria-label={has ? p.sticker.name : `${p.name}: figurinha para ganhar`}
                      className={cn(
                        'flex aspect-square w-full flex-col items-center justify-center rounded-[1.5rem] border-4 p-2',
                        has
                          ? 'border-borda bg-cartao shadow-[0_5px_0_0_var(--color-borda)]'
                          : 'border-dashed border-tinta-suave/50 bg-cartao/40',
                      )}
                    >
                      <Picture
                        src={p.sticker.image}
                        className={cn('h-[70%] w-[70%]', !has && 'opacity-20 grayscale')}
                      />
                      {has && (
                        <span className="text-[0.6em] leading-tight font-semibold">{p.sticker.name}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
