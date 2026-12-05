import { useEffect } from 'react';
import { FRASES } from '@/audio/phrases';
import { voice } from '@/audio/voice';
import { BigButton } from '@/components/child/BigButton';
import { Mascot } from '@/components/child/Mascot';
import { TopBar } from '@/components/child/TopBar';

/**
 * "Descansar" no fim da sessão: o mascote vai dormir e se despede com calma.
 * Nada acontece sozinho (sem contagem); a criança ou o adulto volta ao mundo.
 */
export function Despedida({ mascot, onBack }: { mascot: string; onBack: () => void }) {
  useEffect(() => {
    void voice.speak(FRASES.ateLogo);
  }, []);
  return (
    <div className="flex h-full flex-col">
      <TopBar onListen={() => void voice.speak(FRASES.ateLogo)} onHome={onBack} />
      <main
        className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-5 overflow-y-auto p-6 text-center"
        data-testid="despedida"
      >
        <Mascot
          id={mascot}
          mood="dormindo"
          className="h-[clamp(7rem,28vh,13rem)] w-[clamp(7rem,28vh,13rem)]"
        />
        <h1 className="text-[1.6em] font-semibold">Que bom brincar com você! Até logo!</h1>
        <BigButton tom="azul" className="min-w-56 text-[1.2em]" onClick={onBack} falar={FRASES.voltarMundo}>
          🌍 Voltar ao mundo
        </BigButton>
      </main>
    </div>
  );
}
