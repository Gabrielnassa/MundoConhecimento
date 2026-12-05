/**
 * Batida suave da "Música e dança" (sintetizada, sem arquivos de terceiros):
 * tum · tac · tum · tac, 96 batidas por minuto. Fica em silêncio enquanto a
 * voz fala, para nunca disputar com a instrução.
 */
import { sfx } from './sfx';
import { voice } from './voice';

const PASSO_MS = 625; // 96 bpm

let timer: ReturnType<typeof setInterval> | null = null;
let n = 0;

export const beat = {
  start() {
    if (timer) return;
    n = 0;
    timer = setInterval(() => {
      if (voice.isSpeaking()) return;
      sfx.play(n++ % 2 === 0 ? 'tum' : 'tac');
    }, PASSO_MS);
  },
  stop() {
    if (timer) clearInterval(timer);
    timer = null;
  },
  get playing() {
    return timer !== null;
  },
};
