/**
 * Serviço de voz: `voice.speak(frase | texto)`.
 *
 * 1. Se existir arquivo de voz (listado em `public/audio/manifest.json`),
 *    toca o arquivo com Howler.js. Os arquivos são gravados por pessoa ou
 *    gerados offline com voz neural (`docs/voz.md`).
 * 2. Senão, usa a síntese de fala do navegador (Web Speech API, pt-BR),
 *    velocidade 0,9 e tom levemente mais agudo, preferindo vozes naturais
 *    (neurais). A voz do Google **nunca** é usada (pedido do usuário: soa
 *    robótica); sem outra voz no aparelho, a frase fica só escrita.
 *
 * Na demonstração (página hospedada, com limite de arquivos) os áudios vêm
 * juntos em pacotes (`audio/pacotes.json`, `scripts/audio-pacotes.mjs`).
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

/** Índice dos pacotes da demonstração: arquivo → [pacote, início, tamanho]. */
type IndicePacotes = { pacotes: string[]; arquivos: Record<string, [number, number, number]> };
let indicePacotes: IndicePacotes | null = null;
const pacotes = new Map<number, Promise<ArrayBuffer | null>>();
const urlsDePacote = new Map<string, Promise<string | null>>();
const EM_PACOTES = import.meta.env.MODE === 'demo';
/** Gravações feitas no aparelho (voz do adulto no treino da fono): arquivo → endereço e formato. */
const locais = new Map<string, { url: string; formato: string }>();

/** Lê a lista de áudios gravados disponíveis (gerada por `npm run audio:manifest`). */
export function loadAudioManifest(): Promise<void> {
  if (manifestLoaded) return manifestLoaded;
  manifestLoaded = (async () => {
    try {
      if (EM_PACOTES) {
        const res = await fetch(asset('audio/pacotes.json'), { cache: 'no-cache' });
        if (res.ok) {
          indicePacotes = (await res.json()) as IndicePacotes;
          manifest = new Set(Object.keys(indicePacotes.arquivos));
          return;
        }
      }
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

function lerPacote(i: number): Promise<ArrayBuffer | null> {
  let p = pacotes.get(i);
  if (!p) {
    const nome = indicePacotes?.pacotes[i];
    p = nome
      ? fetch(asset(`audio/${nome}`))
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .catch(() => null)
      : Promise.resolve(null);
    // Falhou: tenta de novo na próxima fala.
    void p.then((b) => b || pacotes.delete(i));
    pacotes.set(i, p);
  }
  return p;
}

/** Endereço tocável do arquivo: o próprio caminho ou um pedaço do pacote (demonstração). */
function enderecoDe(file: string): Promise<string | null> {
  const local = locais.get(file);
  if (local) return Promise.resolve(local.url);
  const pos = indicePacotes?.arquivos[file];
  if (!pos) return Promise.resolve(asset(`audio/${file}`));
  let u = urlsDePacote.get(file);
  if (!u) {
    const [i, inicio, tamanho] = pos;
    u = lerPacote(i).then((buf) =>
      buf
        ? URL.createObjectURL(new Blob([buf.slice(inicio, inicio + tamanho)], { type: 'audio/mpeg' }))
        : null,
    );
    void u.then((x) => x || urlsDePacote.delete(file));
    urlsDePacote.set(file, u);
  }
  return u;
}

export function hasRecording(file?: string): boolean {
  return !!file && (manifest.has(file) || locais.has(file));
}

/** Formato para o Howler a partir do tipo do arquivo gravado ("audio/webm;codecs=opus" → "webm"). */
export function formatoDoTipo(tipo: string): string {
  const sub = tipo.split(';')[0]?.split('/')[1]?.toLowerCase() ?? '';
  if (sub === 'mpeg') return 'mp3';
  if (sub === 'x-m4a' || sub === 'aac') return 'm4a';
  return sub || 'webm';
}

/**
 * Usa uma gravação feita no aparelho (ex.: a voz da mamãe dizendo "boneca")
 * no lugar do arquivo `file`. Sem blob, esquece a gravação.
 */
export function usarGravacaoLocal(file: string, blob: Blob | null): void {
  const antiga = locais.get(file);
  if (antiga) {
    URL.revokeObjectURL(antiga.url);
    for (const [k, h] of howls)
      if (k.startsWith(`${file}|`)) {
        h.unload();
        howls.delete(k);
      }
    locais.delete(file);
  }
  if (blob) locais.set(file, { url: URL.createObjectURL(blob), formato: formatoDoTipo(blob.type) });
}

// ---------- Síntese de fala (TTS) ----------

let chosenVoice: SpeechSynthesisVoice | null = null;

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

/** Vozes femininas pt-BR mais naturais, na ordem de preferência. */
const PREFERIDAS = ['francisca', 'thalita', 'luciana', 'maria', 'vitoria', 'fernanda'];

/** Nota da voz: natural/neural > preferida > do aparelho > Google (última opção). */
function nota(v: SpeechSynthesisVoice): number {
  const nome = v.name.toLowerCase();
  let n = 0;
  if (/natural|neural|online|premium|enhanced|aprimorad/.test(nome)) n += 4;
  const i = PREFERIDAS.findIndex((p) => nome.includes(p));
  if (i >= 0) n += 3 - i * 0.1;
  if (v.localService) n += 0.5;
  return n;
}

/** Voz do Google: nunca (soa robótica; pedido do usuário). */
const ehGoogle = (v: SpeechSynthesisVoice) => /google/i.test(v.name);

export function pickVoice(
  voices: SpeechSynthesisVoice[] = synth()?.getVoices() ?? [],
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const ok = voices.filter((v) => !ehGoogle(v));
  const br = ok.filter((v) => /pt[-_]BR/i.test(v.lang));
  const pool = br.length ? br : ok.filter((v) => /^pt/i.test(v.lang));
  if (!pool.length) return null;
  return [...pool].sort((a, b) => nota(b) - nota(a))[0] ?? null;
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

/**
 * Velocidade normal: Web Audio (sem atraso). Voz mais lenta ou mais rápida:
 * elemento <audio> (html5), que muda a velocidade SEM deixar a voz grossa ou
 * fina — no Web Audio, mudar a velocidade muda também o tom.
 */
function getHowl(file: string, src: string): Howl {
  const html5 = audioSettings.voiceRate !== 1;
  const key = `${file}|${html5 ? 'h' : 'w'}`;
  let h = howls.get(key);
  if (!h) {
    h = new Howl({ src: [src], format: [locais.get(file)?.formato ?? 'mp3'], preload: true, html5 });
    howls.set(key, h);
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
  if (!chosenVoice) chosenVoice = pickVoice();
  // Sem voz boa no aparelho (só a do Google): a frase fica só escrita.
  const voz = chosenVoice;
  if (!voz) return Promise.resolve(true);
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
    u.voice = voz;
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

async function speakFile(file: string, text: string, token: number): Promise<boolean> {
  const src = await enderecoDe(file);
  if (token !== currentToken) return false;
  if (!src) return speakTTS(text, token);
  return new Promise<boolean>((resolve) => {
    const h = getHowl(file, src);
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
    for (const f of files)
      if (f && hasRecording(f))
        void enderecoDe(f).then((src) => {
          if (src) getHowl(f, src);
        });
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
