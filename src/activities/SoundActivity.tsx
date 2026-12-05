import { useMemo } from 'react';
import { useReducedMotion } from 'motion/react';
import { Picture } from '@/components/pictures/Picture';
import { SoundToySvg } from '@/components/pictures/SpeechToys';
import { SUSTAIN_MS_BY_LEVEL } from '@/engine/speech';
import { ActivityFrame } from './ActivityFrame';
import { promptPhrase } from './prompt';
import { SpeakControls } from './SpeakControls';
import type { ActivityProps } from './types';
import { useSpeechTurn } from './useSpeechTurn';
import { useSustainListen } from './useSustainListen';

/**
 * Sons compridos ("aaa", "mmm", "zzz", "sss"): enquanto a criança faz o som,
 * o balão enche, o carro anda ou o foguete sobe. Quanto tempo o som precisa
 * durar cresce com o nível (1 s → 3 s). Parar no meio não tira nada: o
 * brinquedo só espera o som voltar.
 */
export function SoundActivity({ activity, planned, onSolved, setReplay }: ActivityProps<'sound'>) {
  const reduce = useReducedMotion() ?? false;
  const { text, toy, accept } = activity.sound;
  const intro = useMemo(() => [promptPhrase(activity)], [activity]);
  const turn = useSpeechTurn({ activity, onSolved, setReplay, intro, target: text, doneDelayMs: 1100 });
  const feito = turn.fase === 'feito';
  const ouvir = useSustainListen({
    targetMs: SUSTAIN_MS_BY_LEVEL[planned.supportLevel],
    accept,
    active: !feito,
    onDone: (m) => turn.complete('microfone', m),
  });
  const progress = feito ? 1 : ouvir.progress;

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div
        className="flex w-full flex-col items-center gap-3"
        data-testid="som-comprido"
        data-feito={feito || undefined}
      >
        <div className="flex items-center gap-4">
          <div className="borda-crianca flex h-[clamp(4.5rem,13dvh,7rem)] w-[clamp(4.5rem,13dvh,7rem)] items-center justify-center rounded-[1.5rem] bg-cartao p-2">
            <Picture src={activity.prompt.image} className="h-full w-full" />
          </div>
          <span
            className="font-titulo text-[2.4em] leading-none font-semibold tracking-wider text-azul"
            aria-hidden="true"
          >
            {text}
          </span>
        </div>
        <div className="h-[clamp(8rem,30dvh,15rem)] w-full max-w-xl">
          <SoundToySvg toy={toy} progress={progress} level={ouvir.level} done={feito} reduce={reduce} />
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
