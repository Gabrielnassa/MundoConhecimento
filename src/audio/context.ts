/**
 * AudioContext compartilhado (efeitos sintetizados e música).
 * Navegadores bloqueiam som antes do primeiro toque: `unlockAudio()` é
 * chamado no primeiro toque da tela "Quem vai jogar?".
 */
let ctx: AudioContext | null = null;

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (ctx) return ctx;
  const Ctor = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    ctx = null;
  }
  return ctx;
}

/** Volume geral do app (0 a 1), definido pelas configurações da criança. */
export const audioSettings = {
  volume: 0.8,
  voiceOn: true,
  voiceRate: 1,
  musicOn: false,
  jinglesOn: true,
  childName: '',
};

export type AudioSettings = typeof audioSettings;

export function configureAudio(partial: Partial<AudioSettings>) {
  Object.assign(audioSettings, partial);
}

let unlocked = false;

export function isAudioUnlocked() {
  return unlocked;
}

export async function unlockAudio(): Promise<void> {
  const c = getAudioContext();
  if (c && c.state !== 'running') {
    try {
      await c.resume();
    } catch {
      /* ignora */
    }
  }
  if (!unlocked && c) {
    // Toca um buffer silencioso (necessário no iOS).
    const buffer = c.createBuffer(1, 1, 22050);
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.connect(c.destination);
    src.start(0);
  }
  if (!unlocked && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    } catch {
      /* ignora */
    }
  }
  unlocked = true;
}
