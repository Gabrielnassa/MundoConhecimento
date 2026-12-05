import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Picture } from '@/components/pictures/Picture';
import { BurstCounter, SYLLABLE_REPS_BY_LEVEL, type Frame } from '@/engine/speech';
import { ActivityFrame } from './ActivityFrame';
import { promptPhrase } from './prompt';
import { SpeakControls } from './SpeakControls';
import type { ActivityProps } from './types';
import { useListen } from './useListen';
import { useSpeechTurn } from './useSpeechTurn';

/** Posição (%) da margem de saída, das pedras e da margem de chegada. */
function posicoes(pedras: number): number[] {
  const out = [6];
  for (let k = 0; k < pedras; k++) out.push(20 + (60 * k) / Math.max(1, pedras - 1));
  out.push(94);
  return out;
}

/**
 * Sílabas ("pa, pa, pa"): a cada sílaba o sapo pula uma pedra do rio. O
 * microfone conta os pedacinhos de som no aparelho; sem microfone, cada
 * toque no botão é um pulo (como bater palma em cada sílaba). Quantas
 * pedras: 2 a 4, pelo nível.
 */
export function SyllablesActivity({ activity, planned, onSolved, setReplay }: ActivityProps<'syllables'>) {
  const reduce = useReducedMotion();
  const { syllable, image } = activity.syllables;
  const pedras = SYLLABLE_REPS_BY_LEVEL[planned.supportLevel];
  const xs = useMemo(() => posicoes(pedras), [pedras]);
  const intro = useMemo(() => [promptPhrase(activity)], [activity]);
  const turn = useSpeechTurn({ activity, onSolved, setReplay, intro, target: syllable, doneDelayMs: 1000 });
  const feito = turn.fase === 'feito';
  const [pos, setPos] = useState(0);
  const contador = useRef(new BurstCounter());
  const fonte = useRef<'microfone' | 'toque'>('toque');
  const [nivel, setNivel] = useState(0);

  const pular = useCallback(
    (source: 'microfone' | 'toque') => {
      if (source === 'microfone') fonte.current = 'microfone';
      setPos((p) => Math.min(pedras, p + 1));
    },
    [pedras],
  );

  // Última pedra: o sapo chega na outra margem e a brincadeira comemora.
  const { complete } = turn;
  useEffect(() => {
    if (pos < pedras) return;
    const t = setTimeout(() => complete(fonte.current, { bursts: contador.current.count || null }), 350);
    return () => clearTimeout(t);
  }, [complete, pedras, pos]);

  const onFrame = useCallback(
    (f: Frame) => {
      const lv = Math.round(f.level * 10) / 10;
      setNivel((l) => (l === lv ? l : lv));
      if (contador.current.push(f)) pular('microfone');
    },
    [pular],
  );
  const ouvir = useListen(!feito && pos < pedras, onFrame);

  const sapo = feito ? xs.length - 1 : pos;
  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full flex-col items-center gap-3" data-testid="silabas" data-pulos={pos}>
        <div className="flex items-center gap-4">
          {image && (
            <div className="borda-crianca flex h-[clamp(4.5rem,13dvh,7rem)] w-[clamp(4.5rem,13dvh,7rem)] items-center justify-center rounded-[1.5rem] bg-cartao p-2">
              <Picture src={image} className="h-full w-full" />
            </div>
          )}
          <span className="font-titulo text-[2.6em] leading-none font-semibold text-azul" aria-hidden="true">
            {syllable}
          </span>
        </div>

        <div className="relative h-[clamp(7rem,24dvh,12rem)] w-full max-w-2xl overflow-hidden rounded-[2rem] border-4 border-borda bg-[#7CC4F2]">
          <div className="absolute inset-y-0 left-0 w-[12%] bg-[#9BD08A]" />
          <div className="absolute inset-y-0 right-0 w-[12%] bg-[#9BD08A]" />
          {xs.slice(1, -1).map((x, k) => (
            <span
              key={x}
              data-pedra={k + 1}
              className="absolute bottom-[18%] h-[22%] w-[13%] -translate-x-1/2 rounded-[50%] border-4 border-borda bg-[#B8B8B8]"
              style={{ left: `${x}%` }}
            >
              {k < pos && (
                <span className="absolute -top-[110%] left-1/2 -translate-x-1/2 font-titulo text-[1.1em] font-semibold text-tinta">
                  {syllable}
                </span>
              )}
            </span>
          ))}
          <motion.span
            key={sapo}
            className="absolute bottom-[28%] -translate-x-1/2 text-[clamp(2.5rem,9dvh,4.5rem)] leading-none"
            style={{ left: `${xs[sapo]}%` }}
            initial={reduce ? false : { y: -50 }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            aria-hidden="true"
          >
            🐸
          </motion.span>
        </div>

        <SpeakControls
          fase={turn.fase}
          ouvindo={ouvir.ouvindo}
          nivel={nivel}
          fonoMode={turn.fonoMode}
          brilhaFiz={turn.brilhaFiz}
          onFiz={() => pular('toque')}
          onRate={(r) => turn.rate(r, { bursts: contador.current.count || null })}
          fizConteudo={
            <>
              <span aria-hidden="true">🐸</span> {syllable}!
            </>
          }
        />
      </div>
    </ActivityFrame>
  );
}
