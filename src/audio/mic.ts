/**
 * Microfone SÓ no aparelho.
 *
 * - Desligado por padrão: o adulto liga nas configurações da criança.
 * - Não grava: não usa MediaRecorder, não guarda nem envia som. A cada
 *   ~40 ms lê o volume e o tom (ver `engine/speech.ts`) e descarta o resto.
 * - Enquanto o app fala, os quadros viram silêncio (o app não se ouve).
 * - Solta o microfone (some o aviso do navegador) logo que ninguém mais escuta.
 */
import { detectPitch, rms, SoundAnalyzer, toDb, type Frame } from '@/engine/speech';
import { getAudioContext } from './context';
import { voice } from './voice';

/** desligado (configuração) · sem-suporte · pedindo (permissão) · pronto · negado. */
export type MicStatus = 'desligado' | 'sem-suporte' | 'pedindo' | 'pronto' | 'negado';
type Listener = (s: MicStatus) => void;

const FRAME_MS = 40;
/** Depois que o app para de falar, espera o eco sumir. */
const TAIL_MS = 300;
/** Solta o microfone se ninguém voltar a escutar neste tempo. */
const RELEASE_MS = 4000;

let enabled = false;
let status: MicStatus = 'desligado';
let stream: MediaStream | null = null;
let source: MediaStreamAudioSourceNode | null = null;
let analyser: AnalyserNode | null = null;
let opening: Promise<boolean> | null = null;
let releaseTimer: ReturnType<typeof setTimeout> | undefined;
let listeners = 0;
const statusListeners = new Set<Listener>();

function setStatus(s: MicStatus) {
  status = s;
  for (const l of statusListeners) l(s);
}

function supported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    !!getAudioContext()
  );
}

/** Média de cada `k` amostras: barateia a conta do tom (16 kHz bastam). */
function decimate(x: Float32Array, k: number): Float32Array {
  if (k <= 1) return x;
  const out = new Float32Array(Math.floor(x.length / k));
  for (let i = 0; i < out.length; i++) {
    let s = 0;
    for (let j = 0; j < k; j++) s += x[i * k + j] ?? 0;
    out[i] = s / k;
  }
  return out;
}

function release() {
  clearTimeout(releaseTimer);
  for (const t of stream?.getTracks() ?? []) t.stop();
  source?.disconnect();
  stream = null;
  source = null;
  analyser = null;
}

async function open(): Promise<boolean> {
  if (!enabled) return false;
  if (!supported()) {
    setStatus('sem-suporte');
    return false;
  }
  if (analyser) return true;
  if (opening) return opening;
  setStatus('pedindo');
  opening = (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          // Tira o som do próprio app; sem "limpar" ruído nem mexer no volume,
          // para o sopro e o volume real da criança chegarem como são.
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });
      const ctx = getAudioContext()!;
      if (ctx.state === 'suspended') await ctx.resume().catch(() => undefined);
      source = ctx.createMediaStreamSource(stream);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser); // não vai para os alto-falantes
      setStatus('pronto');
      return true;
    } catch {
      release();
      setStatus('negado');
      return false;
    } finally {
      opening = null;
    }
  })();
  return opening;
}

export const mic = {
  /** Ligado nas configurações da criança (padrão: desligado). */
  configure(on: boolean) {
    enabled = on;
    if (!on) {
      release();
      setStatus('desligado');
    } else if (status === 'desligado') setStatus(supported() ? 'pronto' : 'sem-suporte');
  },

  /** Vale a pena esperar som? (ligado e não negado). */
  get usable() {
    return enabled && status !== 'negado' && status !== 'sem-suporte';
  },

  get enabled() {
    return enabled;
  },

  get status() {
    return status;
  },

  supported,

  onStatus(l: Listener) {
    statusListeners.add(l);
    return () => statusListeners.delete(l);
  },

  /** Pede a permissão (área do adulto, num toque do adulto) e solta logo em seguida. */
  async test(): Promise<boolean> {
    const was = enabled;
    enabled = true;
    const ok = await open();
    enabled = was;
    if (!listeners) release();
    if (ok) setStatus(was ? 'pronto' : 'desligado');
    return ok;
  },

  /**
   * Escuta quadro a quadro. Devolve a função para parar. Se o microfone
   * estiver desligado ou negado, não chama nada (a atividade mostra "Eu fiz!").
   */
  listen(onFrame: (f: Frame) => void): () => void {
    let parado = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    let mudoAte = 0;
    listeners++;
    clearTimeout(releaseTimer);
    void open().then((ok) => {
      if (!ok || parado || !analyser) return;
      const a = analyser;
      const sr = a.context.sampleRate;
      const k = Math.max(1, Math.round(sr / 16000));
      const buf = new Float32Array(a.fftSize);
      const analyzer = new SoundAnalyzer();
      timer = setInterval(() => {
        const t = performance.now();
        if (voice.isSpeaking()) mudoAte = t + TAIL_MS;
        if (t < mudoAte) return onFrame(analyzer.mute(t));
        a.getFloatTimeDomainData(buf);
        const db = toDb(rms(buf));
        const pitch = db > -75 ? detectPitch(decimate(buf, k), sr / k) : null;
        onFrame(analyzer.push(t, db, pitch?.clarity ?? 0));
      }, FRAME_MS);
    });
    return () => {
      if (parado) return;
      parado = true;
      clearInterval(timer);
      listeners = Math.max(0, listeners - 1);
      if (!listeners) releaseTimer = setTimeout(release, RELEASE_MS);
    };
  },

  /** Solta o microfone já (ex.: ao sair da sessão). */
  release,
};
