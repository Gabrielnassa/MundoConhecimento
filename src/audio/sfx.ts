/**
 * Efeitos sonoros sintetizados com Web Audio API (placeholders próprios,
 * sem baixar nada). Volumes baixos, envelopes suaves e nenhuma frequência
 * estridente (todas abaixo de ~1,1 kHz na fundamental).
 *
 * Quando houver arquivos gravados, basta trocar a implementação de `play`.
 */
import { audioSettings, getAudioContext } from './context';

export type SfxName =
  'acerto' | 'bloop' | 'fanfarra' | 'pop' | 'conta' | 'estrela' | 'festa' | 'tum' | 'tac' | 'woosh';

type Note = {
  freq: number;
  at: number; // segundos a partir de agora
  dur: number;
  type?: OscillatorType;
  gain?: number;
  glideTo?: number;
};

function playNotes(notes: Note[]) {
  const ctx = getAudioContext();
  if (!ctx || audioSettings.volume <= 0) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const now = ctx.currentTime + 0.005;
  const master = ctx.createGain();
  master.gain.value = Math.min(1, audioSettings.volume) * 0.9;
  master.connect(ctx.destination);
  for (const n of notes) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = n.type ?? 'sine';
    const t0 = now + n.at;
    osc.frequency.setValueAtTime(n.freq, t0);
    if (n.glideTo) osc.frequency.exponentialRampToValueAtTime(n.glideTo, t0 + n.dur);
    const peak = n.gain ?? 0.15;
    // Ataque curto e decaimento suave (sem cliques).
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + n.dur + 0.05);
  }
}

const SONS: Record<SfxName, Note[]> = {
  // "Plim" alegre: duas notas de sino (Sol5 → Dó6).
  acerto: [
    { freq: 784, at: 0, dur: 0.35, gain: 0.16 },
    { freq: 1047, at: 0.09, dur: 0.5, gain: 0.14 },
    { freq: 523, at: 0.09, dur: 0.5, gain: 0.05, type: 'triangle' },
  ],
  // "Bloop" neutro e macio, descendo devagar. Nada de buzina.
  bloop: [{ freq: 420, at: 0, dur: 0.22, gain: 0.12, glideTo: 260 }],
  // Fanfarra curta de fim de sessão (arpejo Dó maior).
  fanfarra: [
    { freq: 523, at: 0, dur: 0.18, type: 'triangle', gain: 0.14 },
    { freq: 659, at: 0.14, dur: 0.18, type: 'triangle', gain: 0.14 },
    { freq: 784, at: 0.28, dur: 0.18, type: 'triangle', gain: 0.14 },
    { freq: 1047, at: 0.42, dur: 0.7, type: 'triangle', gain: 0.15 },
    { freq: 523, at: 0.42, dur: 0.7, type: 'sine', gain: 0.08 },
  ],
  // Toque em botão.
  pop: [{ freq: 600, at: 0, dur: 0.07, gain: 0.07, glideTo: 750 }],
  // Contagem (cada toque num objeto).
  conta: [{ freq: 880, at: 0, dur: 0.12, gain: 0.08, type: 'triangle' }],
  // Estrela voando até a barra.
  estrela: [
    { freq: 660, at: 0, dur: 0.25, gain: 0.06, glideTo: 990 },
    { freq: 990, at: 0.18, dur: 0.25, gain: 0.05 },
  ],
  // Batida da dança: tambor grave e macio ("tum") e um toque leve ("tac").
  tum: [{ freq: 150, at: 0, dur: 0.28, gain: 0.22, glideTo: 55 }],
  tac: [{ freq: 520, at: 0, dur: 0.06, gain: 0.05, type: 'triangle', glideTo: 380 }],
  // Copo descendo / objeto se escondendo.
  woosh: [{ freq: 300, at: 0, dur: 0.35, gain: 0.06, type: 'triangle', glideTo: 160 }],
  // Festa a cada 3 acertos seguidos.
  festa: [
    { freq: 523, at: 0, dur: 0.12, type: 'triangle', gain: 0.1 },
    { freq: 659, at: 0.08, dur: 0.12, type: 'triangle', gain: 0.1 },
    { freq: 784, at: 0.16, dur: 0.12, type: 'triangle', gain: 0.1 },
    { freq: 880, at: 0.24, dur: 0.12, type: 'triangle', gain: 0.1 },
    { freq: 1047, at: 0.32, dur: 0.4, type: 'triangle', gain: 0.12 },
  ],
};

/** Notas (Hz) para escrever as musiquinhas. */
const N = {
  G4: 392,
  A4: 440,
  B4: 494,
  C5: 523,
  D5: 587,
  E5: 659,
  F5: 698,
  G5: 784,
  A5: 880,
  C4: 262,
  G3: 196,
  F4: 349,
  E4: 330,
};

/** Melodia curta: [nota, duração em colcheias]; baixo suave na primeira nota. */
function jingle(notas: [number, number][], baixo: number): Note[] {
  const passo = 0.13;
  let t = 0;
  const out: Note[] = [{ freq: baixo, at: 0, dur: 0.9, gain: 0.07, type: 'sine' }];
  for (const [freq, colcheias] of notas) {
    out.push({ freq, at: t, dur: Math.max(0.16, colcheias * passo * 1.4), gain: 0.11, type: 'triangle' });
    t += colcheias * passo;
  }
  return out;
}

/**
 * Musiquinhas de acerto (~1 s, Dó maior, alegres e macias). Tocam em rodízio
 * para não cansar. Feitas aqui, nota por nota: nenhuma música de terceiros.
 */
const MUSIQUINHAS: Note[][] = [
  jingle(
    [
      [N.C5, 1],
      [N.E5, 1],
      [N.G5, 1],
      [N.E5, 1],
      [N.G5, 1],
      [N.C5 * 2, 3],
    ],
    N.C4,
  ),
  jingle(
    [
      [N.G4, 1],
      [N.C5, 1],
      [N.D5, 1],
      [N.E5, 2],
      [N.D5, 1],
      [N.E5, 3],
    ],
    N.C4,
  ),
  jingle(
    [
      [N.E5, 1],
      [N.D5, 1],
      [N.E5, 1],
      [N.G5, 2],
      [N.A5, 1],
      [N.G5, 3],
    ],
    N.C4,
  ),
  jingle(
    [
      [N.C5, 1],
      [N.C5, 1],
      [N.G5, 2],
      [N.E5, 1],
      [N.F5, 1],
      [N.G5, 3],
    ],
    N.C4,
  ),
  jingle(
    [
      [N.G4, 1],
      [N.B4, 1],
      [N.D5, 1],
      [N.G5, 2],
      [N.D5, 1],
      [N.G5, 3],
    ],
    N.G3,
  ),
];
let proxima = 0;

export const sfx = {
  play(name: SfxName) {
    try {
      playNotes(SONS[name]);
    } catch {
      /* som nunca pode quebrar o jogo */
    }
  },
  /** Musiquinha de comemoração (a próxima do rodízio). */
  musiquinha() {
    try {
      if (!audioSettings.jinglesOn) return playNotes(SONS.acerto);
      playNotes(MUSIQUINHAS[proxima++ % MUSIQUINHAS.length]!);
    } catch {
      /* idem */
    }
  },
};
