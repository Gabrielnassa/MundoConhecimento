/**
 * Toca uma cantiga (lugar "Cantar") nota por nota com Web Audio: melodia em
 * onda triangular, baixo macio uma oitava abaixo e um "tum" leve no começo
 * de cada linha. Volume baixo e sem notas estridentes. Sem arquivos.
 */
import type { Evento } from '@/content/cantigas';
import { audioSettings, getAudioContext } from './context';

export type Tocador = {
  /** Segundos desde o começo da música (contando o ponto de onde começou). */
  tempo(): number;
  parar(): void;
};

/** Começa a tocar a partir do segundo `desde`. Sem áudio, o relógio anda do mesmo jeito. */
export function tocarCantiga(eventos: Evento[], desde = 0): Tocador {
  const ctx = getAudioContext();
  const comeco = performance.now();
  const relogio = () => desde + (performance.now() - comeco) / 1000;
  if (!ctx || audioSettings.volume <= 0) return { tempo: relogio, parar: () => {} };
  if (ctx.state === 'suspended') void ctx.resume();
  const t0 = ctx.currentTime + 0.08 - desde;
  const master = ctx.createGain();
  master.gain.value = Math.min(1, audioSettings.volume) * 0.8;
  master.connect(ctx.destination);
  let linhaAntes = -1;
  for (const e of eventos) {
    if (e.inicio < desde - 0.01) continue;
    const at = t0 + e.inicio;
    nota(ctx, master, e.freq, at, Math.max(0.12, e.dur * 0.92), 'triangle', 0.16);
    nota(ctx, master, e.freq / 2, at, Math.max(0.12, e.dur * 0.8), 'sine', 0.05);
    if (e.linha !== linhaAntes) {
      tum(ctx, master, at);
      linhaAntes = e.linha;
    }
  }
  const inicioCtx = ctx.currentTime;
  return {
    tempo: () => desde + Math.max(0, ctx.currentTime - inicioCtx - 0.08),
    parar: () => {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      setTimeout(() => master.disconnect(), 120);
    },
  };
}

function nota(
  ctx: AudioContext,
  out: AudioNode,
  freq: number,
  at: number,
  dur: number,
  type: OscillatorType,
  pico: number,
) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(pico, at + 0.02);
  g.gain.setValueAtTime(pico * 0.8, at + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g);
  g.connect(out);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function tum(ctx: AudioContext, out: AudioNode, at: number) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.frequency.setValueAtTime(140, at);
  osc.frequency.exponentialRampToValueAtTime(55, at + 0.25);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(0.14, at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
  osc.connect(g);
  g.connect(out);
  osc.start(at);
  osc.stop(at + 0.3);
}
