/**
 * Serviço de voz: `voice.speak(frase | texto)`.
 *
 * 1. Se existir arquivo gravado (listado em `public/audio/manifest.json`),
 *    toca o arquivo com Howler.js.
 * 2. Senão, usa a síntese de fala do navegador (Web Speech API, pt-BR),
 *    velocidade 0,9 e tom levemente mais agudo.
 *
 * Sempre devolve uma Promise que resolve quando a fala termina (ou é
 * interrompida). Nunca rejeita: voz nunca pode travar o jogo.
 */
import { Howl } from 'howler';
import { asset } from '@/lib/asset';
import { audioSettings } from './context';
import { fillName, type Phrase } from './phrases';

export type SpeakInput = string | Phrase | { text: string; file?: string };

const BASE_RATE = 0.9;
const BASE_PITCH = 1.15;

let manifest: Set<string> = new Set();
let manifestLoaded: Promise<void> | null = null;

/** Lê a lista de áudios gravados disponíveis (gerada por `npm run audio:manifest`). */
export function loadAudioManifest(): Promise<void> {
  if (manifestLoaded) return manifestLoaded;
  manifestLoaded = (async () => {
    try {
      const res = await fetch(asset('audio/manifest.json'), { cache: 'no-cache' });
      if (res.ok) {
        const list = (await res.json()) as string[];
        manifest = new Set(list);
      }
    } catch {
      manifest = new Set();
    }
  })();
  return manifestLoaded;
}

export function hasRecording(file?: string): boolean {
  return !!file && manifest.has(file);
}

// ---------- Síntese de fala (TTS) ----------

let chosenVoice: SpeechSynthesisVoice | null = null;

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

const PREFERIDAS = ['google português do brasil', 'luciana', 'francisca', 'thalita', 'maria', 'vitoria'];

function pickVoice(): SpeechSynthesisVoice | null {
  const s = synth();
  if (!s) return null;
  const voices = s.getVoices();
  if (!voices.length) return null;
  const br = voices.filter((v) => /pt[-_]BR/i.test(v.lang));
  const pool = br.length ? br : voices.filter((v) => /^pt/i.test(v.lang));
  if (!pool.length) return null;
  for (const nome of PREFERIDAS) {
    const v = pool.find((x) => x.name.toLowerCase().includes(nome));
    if (v) return v;
  }
  return pool.find((v) => v.localService) ?? pool[0] ?? null;
}

if (synth()) {
  chosenVoice = pickVoice();
  synth()?.addEventListener?.('voiceschanged', () => {
    chosenVoice = pickVoice();
  });
}

// ---------- Estado da fala atual ----------

type Listener = (speaking: boolean) => void;
const listeners = new Set<Listener>();
let speakingCount = 0;
let currentToken = 0;
let currentFinish: (() => void) | null = null;
let currentHowl: Howl | null = null;
const howls = new Map<string, Howl>();

function setSpeaking(delta: number) {
  const before = speakingCount > 0;
  speakingCount = Math.max(0, speakingCount + delta);
  const after = speakingCount > 0;
  if (before !== after) listeners.forEach((l) => l(after));
}

function getHowl(file: string): Howl {
  let h = howls.get(file);
  if (!h) {
    h = new Howl({ src: [asset(`audio/${file}`)], preload: true, html5: false });
    howls.set(file, h);
  }
  return h;
}

function normalize(input: SpeakInput): { text: string; file?: string } {
  if (typeof input === 'string') return { text: input };
  return input;
}

function estimateMs(text: string, rate: number) {
  return Math.min(12000, 600 + (text.length * 85) / rate);
}

function speakTTS(text: string, token: number): Promise<boolean> {
  const s = synth();
  if (!s || typeof SpeechSynthesisUtterance === 'undefined') return Promise.resolve(true);
  return new Promise<boolean>((resolve) => {
    let done = false;
    const rate = BASE_RATE * audioSettings.voiceRate;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      setSpeaking(-1);
      resolve(ok && token === currentToken);
    };
    currentFinish = () => finish(false);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR';
    if (!chosenVoice) chosenVoice = pickVoice();
    if (chosenVoice) u.voice = chosenVoice;
    u.rate = rate;
    u.pitch = BASE_PITCH;
    u.volume = Math.min(1, audioSettings.volume);
    u.onend = () => finish(true);
    u.onerror = () => finish(true);
    // Alguns navegadores não disparam `end`: garantimos o fim por tempo.
    const timer = setTimeout(() => finish(true), estimateMs(text, rate) + 2500);
    setSpeaking(1);
    s.resume();
    s.speak(u);
  });
}

function speakFile(file: string, text: string, token: number): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    const h = getHowl(file);
    currentHowl = h;
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      setSpeaking(-1);
      resolve(ok && token === currentToken);
    };
    currentFinish = () => {
      h.stop();
      finish(false);
    };
    const timer = setTimeout(() => finish(true), 15000);
    h.volume(Math.min(1, audioSettings.volume));
    h.rate(audioSettings.voiceRate);
    setSpeaking(1);
    h.once('end', () => finish(true));
    h.once('loaderror', () => {
      // Arquivo falhou: cai para a síntese de fala.
      if (done) return;
      done = true;
      clearTimeout(timer);
      setSpeaking(-1);
      if (token !== currentToken) return resolve(false);
      void speakTTS(text, token).then(resolve);
    });
    h.once('playerror', () => finish(true));
    h.play();
  });
}

export const voice = {
  /** Fala uma frase. Interrompe a fala anterior. Resolve `true` se terminou normalmente. */
  speak(input: SpeakInput): Promise<boolean> {
    const { text: raw, file } = normalize(input);
    const text = fillName(raw, audioSettings.childName);
    voice.stop();
    const token = ++currentToken;
    if (!audioSettings.voiceOn || !text.trim()) return Promise.resolve(true);
    if (file && hasRecording(file)) return speakFile(file, text, token);
    return speakTTS(text, token);
  },

  /** Fala várias frases em sequência (para se alguma for interrompida). */
  async sequence(inputs: SpeakInput[]): Promise<boolean> {
    for (const i of inputs) {
      const ok = await voice.speak(i);
      if (!ok) return false;
    }
    return true;
  },

  stop() {
    currentToken++;
    const f = currentFinish;
    currentFinish = null;
    f?.();
    currentHowl?.stop();
    currentHowl = null;
    synth()?.cancel();
  },

  /** Pré-carrega arquivos gravados da sessão (evita atraso no feedback). */
  preload(files: (string | undefined)[]) {
    for (const f of files) if (f && hasRecording(f)) getHowl(f);
  },

  isSpeaking() {
    return speakingCount > 0;
  },

  /** Usado pela música de fundo para abaixar o volume durante a narração. */
  onSpeakingChange(l: Listener) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
