import { useState } from 'react';
import { useNavigate } from 'react-router';
import { unlockAudio } from '@/audio/context';
import { ACERTO, ERRO_1 } from '@/audio/phrases';
import { sfx, type SfxName } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { Avatar } from '@/components/child/Avatar';
import { AVATARES } from '@/components/child/avatars';
import { BigButton } from '@/components/child/BigButton';
import { Mascot } from '@/components/child/Mascot';
import { ProgressFruits } from '@/components/child/ProgressFruits';
import { TopBar } from '@/components/child/TopBar';
import { EMOCOES } from '@/components/pictures/constants';
import type { MascotMood } from '@/components/pictures/Mascots';
import { Picture } from '@/components/pictures/Picture';

const SONS: SfxName[] = ['acerto', 'bloop', 'fanfarra', 'pop', 'conta', 'estrela', 'festa'];
const MOODS: MascotMood[] = ['feliz', 'hmm', 'festa', 'dormindo'];

/** Vitrine do design system (útil para o TCC e para testar som/voz no tablet da escola). */
export function DesignPage() {
  const navigate = useNavigate();
  const [feitos, setFeitos] = useState(2);
  const [mood, setMood] = useState<MascotMood>('feliz');
  const [pulse, setPulse] = useState(0);
  return (
    <div className="area-crianca min-h-full pb-16" onPointerDown={() => void unlockAudio()}>
      <TopBar onListen={() => void voice.speak('Ouvir de novo')} onHome={() => navigate('/')}>
        <ProgressFruits total={5} done={feitos} />
      </TopBar>
      <main className="mx-auto flex max-w-5xl flex-col gap-10 p-6">
        <section>
          <h2 className="mb-4 text-[1.2em]">Botões gigantes</h2>
          <div className="flex flex-wrap gap-4">
            <BigButton onClick={() => setFeitos((f) => (f + 1) % 6)}>Próxima fruta</BigButton>
            <BigButton tom="verde">Verde</BigButton>
            <BigButton tom="lilas">Lilás</BigButton>
            <BigButton tom="pessego">Pêssego</BigButton>
            <BigButton tom="azul">Azul</BigButton>
            <BigButton tom="estrela">⭐ Estrela</BigButton>
          </div>
        </section>
        <section>
          <h2 className="mb-4 text-[1.2em]">Sons (Web Audio, sintetizados)</h2>
          <div className="flex flex-wrap gap-4">
            {SONS.map((s) => (
              <BigButton key={s} semSom onClick={() => sfx.play(s)}>
                {s}
              </BigButton>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-4 text-[1.2em]">Voz (gravação ou síntese pt-BR)</h2>
          <div className="flex flex-wrap gap-4">
            <BigButton
              tom="verde"
              onClick={() => void voice.speak(ACERTO[Math.floor(Math.random() * ACERTO.length)]!)}
            >
              Frase de acerto
            </BigButton>
            <BigButton
              tom="azul"
              onClick={() => void voice.speak(ERRO_1[Math.floor(Math.random() * ERRO_1.length)]!)}
            >
              Frase de acolhimento
            </BigButton>
          </div>
        </section>
        <section>
          <h2 className="mb-4 text-[1.2em]">Mascotes</h2>
          <div className="mb-4 flex flex-wrap gap-3">
            {MOODS.map((m) => (
              <BigButton
                key={m}
                onClick={() => {
                  setMood(m);
                  setPulse((p) => p + 1);
                }}
              >
                {m}
              </BigButton>
            ))}
          </div>
          <div className="flex flex-wrap gap-6">
            {['leo', 'tuca', 'lila', 'pingo', 'nina', 'bia', 'biju'].map((id) => (
              <Mascot key={id} id={id} mood={mood} pulse={pulse} className="h-36 w-36" />
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-4 text-[1.2em]">Imagens próprias</h2>
          <div className="grid grid-cols-4 gap-4 sm:grid-cols-8">
            {[
              'shape:circulo:azul',
              'shape:quadrado:vermelho',
              'shape:triangulo:amarelo',
              'shape:estrela:laranja',
              'shape:coracao:rosa',
              'shape:retangulo:verde',
              'shape:losango:roxo',
              'color:vermelho',
              ...EMOCOES.map((e) => `face:${e}`),
              'dots:3',
              'dots:7',
              'money:moeda-1',
              'money:moeda-50c',
              'money:nota-2',
              'money:nota-10',
              'text:A',
              'text:casa',
              'emoji:🍎',
              'emoji:🐘@0.5',
            ].map((src) => (
              <div
                key={src}
                className="borda-crianca flex aspect-square items-center justify-center rounded-3xl bg-cartao p-2"
              >
                <Picture src={src} className="h-full w-full" />
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-4 text-[1.2em]">Avatares</h2>
          <div className="flex flex-wrap gap-4">
            {AVATARES.map((a) => (
              <Avatar key={a.id} id={a.id} className="h-24 w-24" />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
