import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { FALA } from '@/audio/phrases';
import { nameSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { ActivityFrame } from './ActivityFrame';
import { promptPhrase } from './prompt';
import { SpeakControls } from './SpeakControls';
import { SyllableBubbles } from './SyllableBubbles';
import type { ActivityProps } from './types';
import { useSpeechTurn } from './useSpeechTurn';
import { useUtteranceListen } from './useUtteranceListen';

/**
 * "Fale comigo": a criança vê a figura grande, ouve o nome e fala a palavra
 * em pedacinhos, tocando uma bolinha por sílaba ("ga · to"). Com o microfone
 * ligado, o app percebe NO APARELHO os pedacinhos de som (não grava e não
 * reconhece a palavra) e acende as bolinhas sozinho. Toda tentativa vale:
 * não há erro possível, e ela não entra nos percentuais. No modo fono, o
 * adulto marca como foi.
 */
export function SayWordActivity({ activity, onSolved, setReplay }: ActivityProps<'say-word'>) {
  const reduce = useReducedMotion();
  const { word, syllables, audio } = activity.say;
  const fala = useMemo(
    () => (audio ? { ...nameSpeech(word), file: audio } : nameSpeech(word)),
    [audio, word],
  );
  const [pulse, setPulse] = useState(0);
  const intro = useMemo(() => [promptPhrase(activity), fala], [activity, fala]);
  const turn = useSpeechTurn({ activity, onSolved, setReplay, intro, target: word, vez: FALA.faleToque });
  const feito = turn.fase === 'feito';
  const ouvir = useUtteranceListen({ active: !feito, onDone: (m) => turn.complete('microfone', m) });

  const ouvirPalavra = () => {
    setPulse((n) => n + 1);
    void voice.speak(fala);
  };

  const partes = syllables?.length ? syllables : undefined;

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full flex-col items-center gap-4" data-testid="fale-comigo">
        <motion.div
          key={`${pulse}-${feito}`}
          className="borda-crianca flex h-[clamp(7rem,24dvh,14rem)] w-[clamp(7rem,24dvh,14rem)] items-center justify-center rounded-[2.5rem] bg-cartao p-4"
          animate={reduce ? undefined : { scale: [1, 1.06, 1] }}
          transition={{ duration: 0.6 }}
        >
          <Picture src={activity.prompt.image} className="h-full w-full" />
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={ouvirPalavra}
            aria-label={`Ouvir: ${word}`}
            data-testid="ouvir-palavra"
            className="borda-crianca flex h-20 w-20 items-center justify-center rounded-full bg-cartao text-[1.6rem] shadow-[0_6px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]"
          >
            <span aria-hidden="true">🔊</span>
          </button>
          <SyllableBubbles
            texto={word}
            silabas={partes}
            fase={turn.fase}
            bursts={ouvir.bursts}
            onCompleta={() => turn.complete('toque', { bursts: ouvir.bursts || null })}
          />
        </div>
        {turn.fase === 'vez' && (
          <p className="text-[0.9em] font-semibold text-tinta-suave">
            <span aria-hidden="true">👆</span> {FALA.faleToque.text}
          </p>
        )}

        <SpeakControls
          fase={turn.fase}
          ouvindo={ouvir.ouvindo}
          nivel={ouvir.nivel}
          fonoMode={turn.fonoMode}
          brilhaFiz={false}
          onFiz={() => turn.complete('toque')}
          onRate={(r) => turn.rate(r)}
          semFiz
        />
      </div>
    </ActivityFrame>
  );
}
