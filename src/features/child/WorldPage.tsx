import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { trailSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { Avatar } from '@/components/child/Avatar';
import { BigButton } from '@/components/child/BigButton';
import { TopBar } from '@/components/child/TopBar';
import { MascotSvg } from '@/components/pictures/Mascots';
import { TRAILS } from '@/content';
import { TRAIL_BG } from '@/content/trailColors';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';
import { RestScreen } from './RestScreen';
import { useDailyLimitReached } from './useDailyLimit';

/** Mundo: os lugares (trilhas) como ilhas com mascote. A voz diz o nome ao tocar. */
export function WorldPage() {
  const navigate = useNavigate();
  const child = useApp((s) => s.child);
  const settings = useApp((s) => s.settings);
  const limitReached = useDailyLimitReached();
  if (!child || !settings) return null;
  if (limitReached) return <RestScreen />;
  const trails = TRAILS.filter((t) => settings.trailsEnabled.includes(t.id));

  return (
    <div className="flex h-full flex-col bg-[radial-gradient(circle_at_50%_120%,#dceefb_0%,#fff8ec_60%)]">
      <TopBar
        onListen={() => void voice.speak(FRASES.escolhaLugar)}
        onHome={() => {
          useApp.getState().clearChild();
          navigate('/');
        }}
        homeIcon="👥"
        homeLabel="Trocar de criança (segure)"
      >
        <div className="flex items-center justify-center gap-3">
          <Avatar id={child.avatar} className="h-14 w-14" />
          <span className="text-[1.1em] font-semibold">{child.nickname}</span>
        </div>
      </TopBar>
      <main className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-6 overflow-y-auto p-4">
        {/* 2, 3 ou 4 por linha (pela largura), a última linha centralizada (7 lugares = 4 + 3). */}
        <ul
          className="flex w-full max-w-5xl flex-wrap justify-center gap-4 sm:gap-6"
          aria-label="Lugares para brincar"
        >
          {trails.map((t, i) => (
            <motion.li
              key={t.id}
              className="min-w-0 basis-[calc(50%-0.5rem)] sm:basis-[calc(33.333%-1rem)] lg:basis-[calc(25%-1.125rem)]"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.08 * i }}
            >
              <button
                type="button"
                data-testid={`trilha-${t.id}`}
                onClick={() => {
                  sfx.play('pop');
                  void voice.speak(trailSpeech(t));
                  navigate(`/trilha/${t.id}`);
                }}
                className={cn(
                  'borda-crianca flex h-full w-full flex-col items-center gap-2 rounded-[2.5rem] p-4 shadow-[0_8px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-[0_3px_0_0_var(--color-borda)] sm:p-6',
                  TRAIL_BG[t.color],
                )}
              >
                <span className="h-[clamp(4rem,11vh,7rem)] w-[clamp(4rem,11vh,7rem)] sm:h-[clamp(4.5rem,15vh,9rem)] sm:w-[clamp(4.5rem,15vh,9rem)]">
                  <MascotSvg id={t.mascot} />
                </span>
                <span className="text-[1.15em] leading-tight font-semibold">{t.name}</span>
              </button>
            </motion.li>
          ))}
        </ul>
        <div className="flex flex-wrap justify-center gap-4">
          <BigButton tom="estrela" onClick={() => navigate('/colecao')} falar={FRASES.minhaColecao}>
            📒 Minha coleção
          </BigButton>
          <BigButton tom="neutro" onClick={() => navigate('/dias')} falar={FRASES.diasQueBrinquei}>
            📅 Dias que brinquei
          </BigButton>
        </div>
      </main>
    </div>
  );
}
