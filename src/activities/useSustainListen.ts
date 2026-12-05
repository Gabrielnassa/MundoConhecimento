import { useCallback, useRef, useState } from 'react';
import { SustainTracker, type Frame, type SoundAccept } from '@/engine/speech';
import type { SpeechMetrics } from './useSpeechTurn';
import { useListen } from './useListen';

/**
 * Som comprido ou sopro pelo microfone (no aparelho): `progress` soma o tempo
 * de som aceito e nunca volta; `level` é a força do som agora (anima o brinquedo).
 */
export function useSustainListen({
  targetMs,
  accept,
  active,
  onDone,
}: {
  targetMs: number;
  accept: SoundAccept;
  active: boolean;
  onDone: (m: Partial<SpeechMetrics>) => void;
}) {
  const tracker = useRef<SustainTracker | null>(null);
  const [progress, setProgress] = useState(0);
  const [level, setLevel] = useState(0);
  const feito = useRef(false);

  const onFrame = useCallback(
    (f: Frame) => {
      if (feito.current) return;
      tracker.current ??= new SustainTracker(targetMs, accept);
      const r = tracker.current.push(f);
      // Só re-renderiza quando muda o bastante (25 quadros por segundo).
      setProgress((p) => (Math.abs(r.progress - p) >= 0.02 || r.done ? r.progress : p));
      const lv = r.active ? Math.round(f.level * 10) / 10 : 0;
      setLevel((l) => (l === lv ? l : lv));
      if (r.done) {
        feito.current = true;
        setLevel(0);
        onDone(metrics(tracker.current));
      }
    },
    [accept, onDone, targetMs],
  );

  const mic = useListen(active, onFrame);
  const medidas = useCallback(() => (tracker.current ? metrics(tracker.current) : {}), []);
  return { progress, level, medidas, ...mic };
}

function metrics(t: SustainTracker): Partial<SpeechMetrics> {
  return {
    soundMs: Math.round(t.totalMs),
    longestMs: Math.round(t.longestMs),
    voicedMs: Math.round(t.voicedMs),
  };
}
