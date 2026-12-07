import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { BOCA } from '@/audio/phrases';
import { voice } from '@/audio/voice';
import { MouthFace } from '@/components/pictures/MouthFace';
import { MOUTH_MOVES_BY_LEVEL } from '@/engine/support';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';
import { ActivityFrame } from './ActivityFrame';
import { Espelho } from './Espelho';
import { promptPhrase } from './prompt';
import { SpeakControls } from './SpeakControls';
import type { ActivityProps } from './types';
import { useSpeechTurn } from './useSpeechTurn';

/** Ritmo do rosto mostrando o movimento (abre e volta, devagar). */
const TROCA_MS = 1100;

/**
 * Boca esperta (praxias orofaciais, base da fala): o rosto mostra um
 * movimento por vez (beijo, sorriso, língua…) e a criança imita, de
 * preferência diante de um espelho ou do adulto. Com o "Espelho" ligado, a
 * câmera da frente aparece ao lado, só na tela (nada é gravado nem analisado):
 * o app não avalia o movimento; ela ou o adulto toca em "Eu fiz!". Não é avaliada.
 */
export function MouthActivity({ activity, planned, onSolved, setReplay }: ActivityProps<'mouth'>) {
  const reduce = useReducedMotion();
  const espelho = useApp((s) => !!s.settings?.mirrorOn);
  const moves = activity.mouth.moves.slice(0, MOUTH_MOVES_BY_LEVEL[planned.supportLevel]);
  const [i, setI] = useState(0);
  const [mostra, setMostra] = useState(true);
  const move = moves[i] ?? moves[0]!;
  const ultimo = i >= moves.length - 1;

  const intro = useMemo(() => [promptPhrase(activity), BOCA[moves[0]!]], [activity, moves]);
  const turn = useSpeechTurn({
    activity,
    onSolved,
    setReplay,
    intro,
    target: moves.join('+'),
    doneDelayMs: 600,
  });

  // Movimentos seguintes: fala o nome e o "Ouvir de novo" repete o atual.
  useEffect(() => {
    if (i > 0) void voice.speak(BOCA[move]);
    if (i > 0) setReplay(() => void voice.speak(BOCA[move]));
  }, [i, move, setReplay]);

  // O rosto alterna entre o movimento e o rosto parado (para imitar no ritmo).
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setMostra((m) => !m), TROCA_MS);
    return () => clearInterval(t);
  }, [reduce]);

  const fiz = () => {
    if (!ultimo) {
      setI((n) => n + 1);
      setMostra(true);
      return;
    }
    turn.complete('toque');
  };

  // Língua para os lados e bico-sorriso: alternam sem parar no rosto parado.
  const lados = move === 'lingua-lados' || move === 'bico-sorriso';
  const pose = reduce || mostra || lados || turn.fase === 'feito' ? move : 'neutro';
  return (
    <ActivityFrame text={i === 0 ? activity.prompt.text : BOCA[move].text}>
      <div className="flex w-full flex-col items-center gap-4" data-testid="boca" data-move={move}>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <motion.div
            key={`${i}-${turn.fase}`}
            className="h-[clamp(9rem,32dvh,16rem)] w-[clamp(9rem,32dvh,16rem)]"
            initial={reduce ? false : { scale: 0.9 }}
            animate={reduce ? undefined : { scale: turn.fase === 'feito' ? [1, 1.12, 1] : 1 }}
          >
            <MouthFace pose={pose} lado={mostra ? 'esquerda' : 'direita'} />
          </motion.div>
          {espelho && <Espelho />}
        </div>

        {moves.length > 1 && (
          <ol className="flex gap-3" aria-label={`Movimento ${i + 1} de ${moves.length}`}>
            {moves.map((mv, k) => (
              <li
                key={mv}
                className={cn(
                  'h-5 w-5 rounded-full border-4 border-borda',
                  k < i ? 'bg-estrela' : k === i ? 'bg-brilho' : 'bg-cartao',
                )}
              />
            ))}
          </ol>
        )}

        <SpeakControls
          fase={turn.fase}
          ouvindo={false}
          nivel={0}
          fonoMode={turn.fonoMode && ultimo}
          brilhaFiz={turn.brilhaFiz}
          onFiz={fiz}
          onRate={(r) => turn.rate(r)}
        />
      </div>
    </ActivityFrame>
  );
}
