import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { FRASES } from '@/audio/phrases';
import { voice } from '@/audio/voice';
import { Mascot } from '@/components/child/Mascot';
import { TopBar } from '@/components/child/TopBar';

/** Tempo do dia acabou (limite do adulto): despedida gentil, sem contagem regressiva. */
export function RestScreen() {
  const navigate = useNavigate();
  useEffect(() => {
    void voice.speak(FRASES.horaDescansar);
  }, []);
  return (
    <div className="flex h-full flex-col">
      <TopBar
        onListen={() => void voice.speak(FRASES.horaDescansar)}
        onHome={() => navigate('/')}
        homeLabel="Trocar de criança (segure)"
      />
      <main
        className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center"
        data-testid="hora-descansar"
      >
        <Mascot id="leo" mood="dormindo" className="h-48 w-48" />
        <h1 className="text-[1.6em] font-semibold">Hora de descansar! Até amanhã!</h1>
      </main>
    </div>
  );
}
