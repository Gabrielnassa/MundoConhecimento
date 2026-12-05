/**
 * Música de fundo opcional (desligada por padrão).
 * Melodia pentatônica suave, sintetizada (sem arquivos de terceiros).
 * Abaixa sozinha durante a narração e nunca disputa com a voz.
 */
import { audioSettings, getAudioContext } from './context';
import { voice } from './voice';

const MELODIA = [523, 587, 659, 784, 880, 784, 659, 587, 523, 440, 523, 659, 587, 523, 440, 392];
const PASSO = 0.6; // segundos por nota
const VOLUME_NORMAL = 0.035;
const VOLUME_ABAIXADO = 0.006;

let gain: GainNode | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let step = 0;
let unsubscribe: (() => void) | null = null;

function scheduleNote(ctx: AudioContext, out: GainNode) {
  const freq = MELODIA[step % MELODIA.length] ?? 523;
  step++;
  const t0 = ctx.currentTime + 0.02;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq / 2; // uma oitava abaixo: mais calmo
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(1, t0 + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + PASSO * 1.6);
  osc.connect(g);
  g.connect(out);
  osc.start(t0);
  osc.stop(t0 + PASSO * 1.7);
}

export const music = {
  start() {
    const ctx = getAudioContext();
    if (!ctx || timer || !audioSettings.musicOn) return;
    gain = ctx.createGain();
    gain.gain.value = (voice.isSpeaking() ? VOLUME_ABAIXADO : VOLUME_NORMAL) * audioSettings.volume;
    gain.connect(ctx.destination);
    const out = gain;
    timer = setInterval(() => scheduleNote(ctx, out), PASSO * 1000);
    unsubscribe = voice.onSpeakingChange((speaking) => {
      if (!gain) return;
      const alvo = (speaking ? VOLUME_ABAIXADO : VOLUME_NORMAL) * audioSettings.volume;
      gain.gain.setTargetAtTime(alvo, ctx.currentTime, 0.15);
    });
  },
  stop() {
    if (timer) clearInterval(timer);
    timer = null;
    unsubscribe?.();
    unsubscribe = null;
    gain?.disconnect();
    gain = null;
  },
  sync() {
    if (audioSettings.musicOn) music.start();
    else music.stop();
  },
};
