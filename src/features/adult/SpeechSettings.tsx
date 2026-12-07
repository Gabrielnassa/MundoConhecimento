import { useState } from 'react';
import { Link } from 'react-router';
import { mic } from '@/audio/mic';
import { Card, CardTitle } from '@/components/adult/ui/card';
import { Hint, Switch } from '@/components/adult/ui/field';
import type { ChildSettings } from '@/data/types';

type Props = {
  childId: string;
  s: ChildSettings;
  set: <K extends keyof ChildSettings>(k: K, v: ChildSettings[K]) => void;
};

/**
 * Fala (inspirado no SofiaFala/USP): microfone só no aparelho, "Agora fale!"
 * e modo fono. Ligar o microfone pede a permissão do navegador neste toque.
 */
export function SpeechSettings({ childId, s, set }: Props) {
  const [aviso, setAviso] = useState('');

  const ligarMic = async (on: boolean) => {
    setAviso('');
    if (!on) return set('micOn', false);
    if (!mic.supported()) {
      setAviso('Este navegador não oferece microfone. Os exercícios de fala usam o botão "Eu fiz!".');
      return;
    }
    if (await mic.test()) set('micOn', true);
    else
      setAviso(
        'O navegador não deixou usar o microfone. Libere o microfone para este site nas configurações do navegador e tente de novo.',
      );
  };

  return (
    <Card className="flex flex-col gap-3">
      <CardTitle>Fala</CardTitle>
      <div>
        <Switch
          id="microfone"
          label="Usar o microfone"
          description="Mede sopro, volume e quanto tempo o som dura, aqui no aparelho."
          checked={s.micOn ?? false}
          onChange={(v) => void ligarMic(v)}
        />
        <Hint>
          Nada é gravado nem enviado: o som é lido e descartado na hora. O app não entende palavras; nas
          palavras e frases, quem diz como foi é o adulto. Sem microfone, a criança ou o adulto toca em
          &quot;Eu fiz!&quot;.
        </Hint>
        {aviso && (
          <p role="alert" className="mt-2 text-base font-bold text-[#9b1c1c]">
            {aviso}
          </p>
        )}
      </div>
      <Switch
        id="espelho"
        label="Espelho na boca esperta"
        description="A câmera da frente mostra a criança ao lado do rosto do app, como um espelho, para ela ver a própria boca."
        checked={s.mirrorOn ?? false}
        onChange={(v) => set('mirrorOn', v)}
      />
      <Hint>
        A imagem só aparece na tela: nada é gravado, fotografado, analisado ou enviado, e a câmera desliga
        quando o exercício termina.
      </Hint>
      <Switch
        id="agoraFale"
        label='"Agora fale!" depois dos acertos'
        description="Nos outros lugares, depois de acertar, a criança é convidada a dizer o nome da figura. Sempre dá para pular."
        checked={s.speechFollowUp ?? true}
        onChange={(v) => set('speechFollowUp', v)}
      />
      <Switch
        id="modoFono"
        label="Modo fono"
        description='Nos exercícios de fala aparecem três botões para o adulto marcar como foi: "Conseguiu", "Com ajuda" ou "Ainda não". A criança sempre ganha a festa.'
        checked={s.fonoMode ?? false}
        onChange={(v) => set('fonoMode', v)}
      />
      <Link to={`/adulto/crianca/${childId}/fala`} className="text-base font-bold text-azul underline">
        Montar o treino da fono e ver a evolução da fala
      </Link>
    </Card>
  );
}
