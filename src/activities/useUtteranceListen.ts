import { useCallback, useRef, useState } from 'react';
import { UtteranceDetector, type Frame } from '@/engine/speech';
import type { SpeechMetrics } from './useSpeechTurn';
import { useListen } from './useListen';

/**
 * Percebe (no aparelho) que a criança falou uma palavra ou frase: houve voz e
 * depois uma pausa. Não reconhece QUAL palavra: quem avalia é o adulto.
 * `bursts` acompanha os pedacinhos de som enquanto ela fala.
 */
export function useUtteranceListen({
  active,
  onDone,
  minMs = 150,
  endSilenceMs = 700,
  maxMs = 6000,
}: {
  active: boolean;
  onDone: (m: Partial<SpeechMetrics>) => void;
  minMs?: number;
  endSilenceMs?: number;
  maxMs?: number;
}) {
  const det = useRef<UtteranceDetector | null>(null);
  const feito = useRef(false);
  const [nivel, setNivel] = useState(0);
  const [bursts, setBursts] = useState(0);

  const onFrame = useCallback(
    (f: Frame) => {
      if (feito.current) return;
      det.current ??= new UtteranceDetector(minMs, endSilenceMs, maxMs);
      const r = det.current.push(f);
      const lv = Math.round(f.level * 10) / 10;
      setNivel((l) => (l === lv ? l : lv));
      const b = det.current.burstsSoFar;
      setBursts((x) => (x === b ? x : b));
      if (r) {
        feito.current = true;
        setNivel(0);
        onDone({ soundMs: r.durationMs, voicedMs: r.voicedMs, bursts: r.bursts });
      }
    },
    [endSilenceMs, maxMs, minMs, onDone],
  );
  const mic = useListen(active, onFrame);
  return { nivel, bursts, ...mic };
}
