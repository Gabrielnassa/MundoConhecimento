/**
 * Escada de acolhimento para atividades de escolha (seção 6.3 do SPEC):
 *  1º erro: "bloop" suave, a opção balança e volta, frase de acolhimento e o
 *           enunciado é repetido;
 *  2º erro: a opção tocada fica apagada e a certa brilha ("Olha essa aqui brilhando!");
 *  3º erro: só a certa fica; a mãozinha mostra; ao tocar, comemoração completa
 *           ("Isso! Agora você aprendeu!") e o resultado é "demonstrated".
 * Nível 1: se a criança esperar, a certa começa a brilhar (dica por atraso).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { errorStage, nextMissPhrase, resultFor } from '@/engine/feedback';
import type { ActivityProps } from './types';
import { HINT_DELAY_MS, promptPhrase } from './prompt';

export type OptionState = {
  faded: boolean;
  glow: boolean;
  wiggle: number;
  solved: boolean;
  pointing: boolean;
};

type Args = Pick<ActivityProps, 'planned' | 'onSolved' | 'onMiss'> & {
  answer: string;
  /** Liga a dica por atraso só quando a escolha já está disponível. */
  hintEnabled?: boolean;
  /** Demonstração personalizada (ex.: contar junto antes de apontar). */
  onDemonstrate?: () => Promise<void> | void;
};

export function useChoiceFeedback({
  planned,
  onSolved,
  onMiss,
  answer,
  hintEnabled = true,
  onDemonstrate,
}: Args) {
  const [errors, setErrors] = useState(0);
  const [faded, setFaded] = useState<Set<string>>(new Set());
  const [glow, setGlow] = useState(false);
  const [pointing, setPointing] = useState(false);
  const [wiggle, setWiggle] = useState<{ id: string; n: number } | null>(null);
  const [solvedId, setSolvedId] = useState<string | null>(null);
  const [delayedHint, setDelayedHint] = useState(false);
  const start = useRef(0);

  // Tempo de resposta conta a partir de quando a atividade aparece.
  useEffect(() => {
    start.current = performance.now();
  }, []);

  useEffect(() => {
    if (!planned.delayedHint || !hintEnabled) return;
    const t = setTimeout(() => setDelayedHint(true), HINT_DELAY_MS);
    return () => clearTimeout(t);
  }, [planned.delayedHint, hintEnabled]);

  const choose = useCallback(
    (id: string) => {
      if (solvedId || faded.has(id)) return;
      if (id === answer) {
        setSolvedId(id);
        voice.stop();
        onSolved({
          result: resultFor(errors, { demonstrated: pointing, waitedForHint: delayedHint && errors === 0 }),
          errors,
          responseTimeMs: performance.now() - start.current,
        });
        return;
      }
      const e = errors + 1;
      const stage = errorStage(e);
      setErrors(e);
      sfx.play('bloop');
      onMiss(stage);
      if (stage === 'retry') {
        setWiggle({ id, n: e });
        void voice.sequence([nextMissPhrase(), promptPhrase(planned.activity)]);
      } else if (stage === 'narrow') {
        setFaded((f) => new Set(f).add(id));
        setGlow(true);
        void voice.speak(FRASES.dicaBrilho);
      } else {
        const others = planned.options.map((o) => o.id).filter((o) => o !== answer);
        setFaded(new Set(others));
        setGlow(true);
        void (async () => {
          await onDemonstrate?.();
          setPointing(true);
          await voice.speak(FRASES.demonstracao);
        })();
      }
    },
    [answer, delayedHint, errors, faded, onDemonstrate, onMiss, onSolved, planned, pointing, solvedId],
  );

  const stateFor = (id: string): OptionState => ({
    faded: faded.has(id),
    glow: id === answer && (glow || delayedHint) && !solvedId,
    wiggle: wiggle?.id === id ? wiggle.n : 0,
    solved: solvedId === id,
    pointing: pointing && id === answer && !solvedId,
  });

  return { choose, stateFor, errors, solved: !!solvedId };
}
