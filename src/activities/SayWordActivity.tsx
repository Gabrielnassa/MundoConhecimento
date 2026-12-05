import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { nameSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { BigButton } from '@/components/child/BigButton';
import { Picture } from '@/components/pictures/Picture';
import { cn } from '@/lib/cn';
import { ActivityFrame } from './ActivityFrame';
import { speakPrompt } from './prompt';
import type { ActivityProps } from './types';

/** Cores alternadas das sílabas (leitura global: a palavra inteira, com as partes visíveis). */
const CORES_SILABA = ['text-azul', 'text-rosa'];

/**
 * "Fale comigo": a criança vê a figura grande, ouve o nome e tenta falar.
 * O app não ouve a criança (nenhum microfone, nenhuma gravação): o adulto
 * ou a própria criança toca em "Eu falei!". Toda tentativa vale — não há
 * erro possível nesta atividade, e ela não entra nos percentuais.
 */
export function SayWordActivity({ activity, onSolved, setReplay }: ActivityProps<'say-word'>) {
  const reduce = useReducedMotion();
  const { word, syllables, audio } = activity.say;
  const fala = useMemo(
    () => (audio ? { ...nameSpeech(word), file: audio } : nameSpeech(word)),
    [audio, word],
  );
  const [ouviu, setOuviu] = useState(false);
  const [pulse, setPulse] = useState(0);
  const start = useRef(0);
  const done = useRef(false);

  const ouvir = useCallback(() => {
    setPulse((n) => n + 1);
    void voice.speak(fala).then(() => setOuviu(true));
  }, [fala]);

  useEffect(() => {
    start.current = performance.now();
    const intro = () =>
      void speakPrompt(activity).then((ok) => {
        if (!ok) return;
        setPulse((n) => n + 1);
        return voice.speak(fala).then(() => setOuviu(true));
      });
    setReplay(intro);
    intro();
  }, [activity, fala, setReplay]);

  const falei = () => {
    if (done.current) return;
    done.current = true;
    onSolved({ result: 'correct', errors: 0, responseTimeMs: performance.now() - start.current });
  };

  const partes = syllables?.length ? syllables : [word];

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full flex-col items-center gap-5">
        <motion.div
          key={pulse}
          className="borda-crianca flex h-48 w-48 items-center justify-center rounded-[2.5rem] bg-cartao p-4 sm:h-60 sm:w-60"
          animate={reduce ? undefined : { scale: [1, 1.06, 1] }}
          transition={{ duration: 0.6 }}
        >
          <Picture src={activity.prompt.image} className="h-full w-full" />
        </motion.div>

        <button
          type="button"
          onClick={ouvir}
          aria-label={`Ouvir: ${word}`}
          data-testid="ouvir-palavra"
          className="borda-crianca flex min-h-20 items-center gap-4 rounded-bolha bg-cartao px-6 py-2 shadow-[0_6px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]"
        >
          <span className="text-[1.4rem]" aria-hidden="true">
            🔊
          </span>
          <span className="font-titulo text-[2.2em] leading-none font-semibold lowercase" aria-hidden="true">
            {partes.map((s, i) => (
              <span key={i} className={CORES_SILABA[i % CORES_SILABA.length]}>
                {s}
                {i < partes.length - 1 && <span className="text-tinta-suave">·</span>}
              </span>
            ))}
          </span>
        </button>

        <BigButton
          tom="estrela"
          onClick={falei}
          className={cn('min-h-24 px-10 text-[1.2em]', ouviu && 'dica-brilho')}
          data-testid="eu-falei"
        >
          <span aria-hidden="true">🗣️</span> Eu falei!
        </BigButton>
      </div>
    </ActivityFrame>
  );
}
