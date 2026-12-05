import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { FALA } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { Picture } from '@/components/pictures/Picture';
import { silabasAprox } from '@/engine/speech';
import { cn } from '@/lib/cn';
import { ActivityFrame } from './ActivityFrame';
import { promptPhrase } from './prompt';
import { SpeakControls } from './SpeakControls';
import type { ActivityProps } from './types';
import { useSpeechTurn } from './useSpeechTurn';
import { useUtteranceListen } from './useUtteranceListen';

/**
 * Frases de 2 a 4 palavras ("Quero água", "O gato dorme"), cada palavra com
 * figura. A voz lê a frase e a criança repete. Com o microfone ligado, as
 * palavras acendem conforme ela fala (pelos pedacinhos de som, no aparelho)
 * e o app comemora quando ela termina; sem microfone, ela fala tocando cada
 * figura, uma por palavra, da esquerda para a direita.
 */
export function PhraseActivity({ activity, onSolved, setReplay }: ActivityProps<'phrase'>) {
  const reduce = useReducedMotion();
  const words = activity.phrase.words;
  const frase = words.map((w) => w.text).join(' ');
  const intro = useMemo(() => [promptPhrase(activity)], [activity]);
  const turn = useSpeechTurn({
    activity,
    onSolved,
    setReplay,
    intro,
    target: frase,
    vez: FALA.faleToquePalavras,
  });
  const [toques, setToques] = useState(0);
  const feito = turn.fase === 'feito';
  const ouvir = useUtteranceListen({
    active: !feito,
    onDone: (m) => turn.complete('microfone', m),
    minMs: 300,
    endSilenceMs: 900,
    maxMs: 9000,
  });

  // Palavra k acende quando os pedacinhos de som chegam a ~60% das sílabas até ela.
  const limites = useMemo(
    () => words.map((_, k) => words.slice(0, k + 1).reduce((n, w) => n + silabasAprox(w.text), 0)),
    [words],
  );
  const pelaVoz = limites.filter((l) => ouvir.bursts >= Math.ceil(l * 0.6)).length;
  const acesas = feito ? words.length : Math.max(toques, pelaVoz);

  const tocar = () => {
    if (turn.fase !== 'vez') return;
    sfx.play('tac');
    const n = Math.min(words.length, acesas + 1);
    setToques(n);
    if (n >= words.length) turn.complete('toque', { bursts: ouvir.bursts || null });
  };

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full flex-col items-center gap-4" data-testid="frase">
        <ol className="flex flex-wrap items-end justify-center gap-3 sm:gap-5" aria-label={frase}>
          {words.map((w, k) => (
            <motion.li
              key={k}
              initial={reduce ? false : { y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: reduce ? 0 : 0.15 * k }}
            >
              <button
                type="button"
                onClick={tocar}
                disabled={turn.fase !== 'vez'}
                aria-label={w.text}
                data-palavra-frase={k}
                data-acesa={k < acesas || undefined}
                className={cn(
                  'borda-crianca flex min-w-24 flex-col items-center gap-1 rounded-[1.75rem] px-3 py-2 transition-colors duration-200 disabled:cursor-default',
                  k < acesas ? 'bg-estrela-claro' : 'bg-cartao',
                  turn.fase === 'vez' && k === acesas && turn.brilhaFiz && 'dica-brilho',
                )}
              >
                <span className="flex h-[clamp(3.5rem,13dvh,6.5rem)] w-[clamp(3.5rem,13dvh,6.5rem)] items-center justify-center">
                  {w.image ? <Picture src={w.image} className="h-full w-full" /> : null}
                </span>
                <span className="font-titulo text-[1.5em] leading-none font-semibold">{w.text}</span>
              </button>
            </motion.li>
          ))}
        </ol>
        {turn.fase === 'vez' && (
          <p className="text-[0.9em] font-semibold text-tinta-suave">
            <span aria-hidden="true">👆</span> {FALA.faleToquePalavras.text}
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
