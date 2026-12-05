import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { nameSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { ActivityFrame } from './ActivityFrame';
import { promptPhrase } from './prompt';
import { SpeakControls } from './SpeakControls';
import type { ActivityProps } from './types';
import { useSpeechTurn } from './useSpeechTurn';
import { useUtteranceListen } from './useUtteranceListen';

/** Cores alternadas das sílabas (leitura global: a palavra inteira, com as partes visíveis). */
const CORES_SILABA = ['text-azul', 'text-rosa'];

/**
 * "Fale comigo": a criança vê a figura grande, ouve o nome e tenta falar.
 * Com o microfone ligado, o app percebe NO APARELHO que ela falou (não grava
 * e não reconhece a palavra) e comemora sozinho; sem microfone, a criança ou
 * o adulto toca em "Eu falei!". Toda tentativa vale: não há erro possível,
 * e ela não entra nos percentuais. No modo fono, o adulto marca como foi.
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
  const turn = useSpeechTurn({ activity, onSolved, setReplay, intro, target: word });
  const feito = turn.fase === 'feito';
  const ouvir = useUtteranceListen({ active: !feito, onDone: (m) => turn.complete('microfone', m) });

  const ouvirPalavra = () => {
    setPulse((n) => n + 1);
    void voice.speak(fala);
  };

  const partes = syllables?.length ? syllables : [word];
  // Enquanto a criança fala, as sílabas acendem uma a uma.
  const acesas = feito ? partes.length : Math.min(partes.length, ouvir.bursts);

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full flex-col items-center gap-4" data-testid="fale-comigo">
        <motion.div
          key={`${pulse}-${feito}`}
          className="borda-crianca flex h-[clamp(8rem,27dvh,15rem)] w-[clamp(8rem,27dvh,15rem)] items-center justify-center rounded-[2.5rem] bg-cartao p-4"
          animate={reduce ? undefined : { scale: [1, 1.06, 1] }}
          transition={{ duration: 0.6 }}
        >
          <Picture src={activity.prompt.image} className="h-full w-full" />
        </motion.div>

        <button
          type="button"
          onClick={ouvirPalavra}
          aria-label={`Ouvir: ${word}`}
          data-testid="ouvir-palavra"
          className="borda-crianca flex min-h-20 items-center gap-4 rounded-bolha bg-cartao px-6 py-2 shadow-[0_6px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]"
        >
          <span className="text-[1.4rem]" aria-hidden="true">
            🔊
          </span>
          <span className="font-titulo text-[2.2em] leading-none font-semibold lowercase" aria-hidden="true">
            {partes.map((s, i) => (
              <span
                key={i}
                className={i < acesas ? 'rounded-xl bg-estrela-claro text-verde' : CORES_SILABA[i % CORES_SILABA.length]}
              >
                {s}
                {i < partes.length - 1 && <span className="text-tinta-suave">·</span>}
              </span>
            ))}
          </span>
        </button>

        <SpeakControls
          fase={turn.fase}
          ouvindo={ouvir.ouvindo}
          nivel={ouvir.nivel}
          fonoMode={turn.fonoMode}
          brilhaFiz={turn.brilhaFiz || (!ouvir.ouvindo && turn.fase === 'vez')}
          onFiz={() => turn.complete('toque')}
          onRate={(r) => turn.rate(r)}
          fizLabel="falei"
        />
      </div>
    </ActivityFrame>
  );
}
