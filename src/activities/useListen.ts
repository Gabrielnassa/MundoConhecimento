import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { mic } from '@/audio/mic';
import type { Frame } from '@/engine/speech';

const subscribe = (cb: () => void) => mic.onStatus(cb);
const usable = () => mic.usable;

/**
 * Escuta o microfone (só no aparelho) enquanto `active`. `onFrame` recebe
 * cada quadro já classificado (silêncio, voz, sopro).
 *  - `usable`: o adulto ligou o microfone e o navegador não negou;
 *  - `ouvindo`: já chegou som do microfone (mostra a orelhinha "Estou ouvindo").
 * Sem microfone a atividade continua com o botão "Eu fiz!".
 */
export function useListen(active: boolean, onFrame: (f: Frame) => void) {
  const cb = useRef(onFrame);
  useEffect(() => {
    cb.current = onFrame;
  });
  const podeUsar = useSyncExternalStore(subscribe, usable, usable);
  const [ouvindo, setOuvindo] = useState(false);

  useEffect(() => {
    if (!active || !podeUsar) return;
    let primeiro = true;
    const stop = mic.listen((f) => {
      if (primeiro) {
        primeiro = false;
        setOuvindo(true);
      }
      cb.current(f);
    });
    return () => {
      stop();
      setOuvindo(false);
    };
  }, [active, podeUsar]);

  return { usable: podeUsar, ouvindo };
}
