import { useMemo } from 'react';
import { useReducedMotion } from 'motion/react';
import { BlowToySvg } from '@/components/pictures/SpeechToys';
import { BLOW_MS_BY_LEVEL } from '@/engine/speech';
import { ActivityFrame } from './ActivityFrame';
import { promptPhrase } from './prompt';
import { SpeakControls } from './SpeakControls';
import type { ActivityProps } from './types';
import { useSpeechTurn } from './useSpeechTurn';
import { useSustainListen } from './useSustainListen';

/**
 * Soprar (controle do ar, base da fala): o sopro apaga a vela, leva o barco,
 * faz bolhas, gira o catavento ou sobe a pena. O microfone percebe o sopro
 * no aparelho (nada é gravado); sem microfone, a criança sopra e toca em
 * "Eu fiz!". O progresso soma e nunca volta para trás.
 */
export function BlowActivity({ activity, planned, onSolved, setReplay }: ActivityProps<'blow'>) {
  const reduce = useReducedMotion() ?? false;
  const intro = useMemo(() => [promptPhrase(activity)], [activity]);
  const turn = useSpeechTurn({ activity, onSolved, setReplay, intro, target: activity.blow.toy, doneDelayMs: 1300 });
  const feito = turn.fase === 'feito';
  const ouvir = useSustainListen({
    targetMs: BLOW_MS_BY_LEVEL[planned.supportLevel],
    accept: 'sopro',
    active: !feito,
    onDone: (m) => turn.complete('microfone', m),
  });
  const progress = feito ? 1 : ouvir.progress;

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full flex-col items-center gap-4" data-testid="sopro" data-feito={feito || undefined}>
        <div className="h-[clamp(9rem,34dvh,17rem)] w-full max-w-xl">
          <BlowToySvg toy={activity.blow.toy} progress={progress} level={ouvir.level} done={feito} reduce={reduce} />
        </div>
        <SpeakControls
          fase={turn.fase}
          ouvindo={ouvir.ouvindo}
          nivel={ouvir.level}
          fonoMode={turn.fonoMode}
          brilhaFiz={turn.brilhaFiz}
          onFiz={() => turn.complete('toque', ouvir.medidas())}
          onRate={(r) => turn.rate(r, ouvir.medidas())}
        />
      </div>
    </ActivityFrame>
  );
}
