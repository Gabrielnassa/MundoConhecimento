import { useState } from 'react';
import { unlockAudio } from '@/audio/context';
import { voice } from '@/audio/voice';
import { BigButton } from '@/components/child/BigButton';
import { Mascot } from '@/components/child/Mascot';

/** Fase 1: tela de boas-vindas que desbloqueia o áudio no primeiro toque. */
export function StartPage() {
  const [ok, setOk] = useState(false);
  return (
    <main className="area-crianca flex min-h-full flex-col items-center justify-center gap-8 p-6 text-center">
      <Mascot id="leo" mood={ok ? 'festa' : 'feliz'} pulse={ok ? 1 : 0} className="h-48 w-48" />
      <h1 className="text-[1.6em] font-semibold">Mundo do Conhecimento</h1>
      <BigButton
        tom="estrela"
        className="text-[1.2em]"
        onClick={async () => {
          await unlockAudio();
          setOk(true);
          void voice.speak('Oi! Vamos brincar?');
        }}
      >
        ▶️ Toque para começar
      </BigButton>
      <a href="/design" className="text-base underline">
        Ver design system
      </a>
    </main>
  );
}
