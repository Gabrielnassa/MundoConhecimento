/**
 * Escuta da fala feita SÓ no aparelho (inspirada no SofiaFala/USP).
 *
 * Nada aqui grava ou guarda som: cada quadro de ~40 ms vira três números
 * (volume em dB, "clareza" de voz e o tom) e é descartado. Os detectores
 * abaixo transformam esses números em progresso de brincadeira: o balão que
 * enche enquanto a criança faz "aaa", a vela que apaga com o sopro, o sapo
 * que pula a cada "pa".
 *
 * O app não reconhece palavras: só percebe que houve voz, quanto tempo durou
 * e quantos "pedacinhos" (sílabas) teve. Quem avalia a palavra é o adulto.
 */

/** O que o quadro de som parece ser. */
export type SoundKind = 'silencio' | 'voz' | 'sopro';
/** O que a brincadeira aceita: voz (vogal, mmm, zzz), sopro (vela, sss, fff) ou qualquer som. */
export type SoundAccept = 'voz' | 'sopro' | 'som';

export type Frame = {
  /** Instante do quadro (ms). */
  t: number;
  db: number;
  kind: SoundKind;
  /** Força do som acima do limiar, de 0 a 1 (para animar a vela, o balão…). */
  level: number;
};

/** Volume eficaz (RMS) de um trecho de som. */
export function rms(samples: ArrayLike<number>): number {
  let s = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i] ?? 0;
    s += x * x;
  }
  return samples.length ? Math.sqrt(s / samples.length) : 0;
}

/** Volume em dBFS (0 = o máximo do microfone; silêncio absoluto ≈ -160). */
export function toDb(value: number): number {
  return 20 * Math.log10(Math.max(value, 1e-8));
}

export type Pitch = { hz: number; clarity: number };

/**
 * Tom da voz por autocorrelação normalizada. `clarity` perto de 1 = som
 * periódico (voz, vogal, mmm); perto de 0 = ruído (sopro, sss, vento).
 * Só procura o pico depois que a autocorrelação cruza o zero, para o ronco
 * grave do sopro no microfone não passar por voz.
 */
export function detectPitch(
  samples: ArrayLike<number>,
  sampleRate: number,
  minHz = 70,
  maxHz = 800,
): Pitch | null {
  const n = samples.length;
  const minLag = Math.max(2, Math.floor(sampleRate / maxHz));
  const maxLag = Math.min(n - 2, Math.ceil(sampleRate / minHz));
  if (maxLag <= minLag) return null;
  const x = samples;
  const r = new Float64Array(maxLag + 2);
  let cruzou = 0;
  for (let lag = 1; lag <= maxLag + 1; lag++) {
    let ab = 0;
    let aa = 0;
    let bb = 0;
    for (let i = 0; i + lag < n; i++) {
      const a = x[i] ?? 0;
      const b = x[i + lag] ?? 0;
      ab += a * b;
      aa += a * a;
      bb += b * b;
    }
    const v = aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0;
    r[lag] = v;
    if (!cruzou && v < 0) cruzou = lag;
  }
  if (!cruzou) return null;
  // Picos de verdade (maiores que os vizinhos); fica com o PRIMEIRO quase tão
  // alto quanto o maior, para não pegar o dobro do período (erro de oitava).
  const picos: number[] = [];
  let max = 0;
  for (let lag = Math.max(minLag, cruzou); lag <= maxLag; lag++) {
    const v = r[lag] ?? 0;
    if (v > 0 && v >= (r[lag - 1] ?? 0) && v >= (r[lag + 1] ?? 0)) {
      picos.push(lag);
      max = Math.max(max, v);
    }
  }
  const bestLag = picos.find((lag) => (r[lag] ?? 0) >= 0.9 * max) ?? 0;
  if (!bestLag) return null;
  const best = r[bestLag] ?? 0;
  // Interpolação parabólica para um tom mais fino.
  const a = r[bestLag - 1] ?? best;
  const c = r[bestLag + 1] ?? best;
  const den = a - 2 * best + c;
  const shift = den ? (0.5 * (a - c)) / den : 0;
  return { hz: sampleRate / (bestLag + Math.max(-0.5, Math.min(0.5, shift))), clarity: best };
}

/** Clareza mínima para chamar de voz. */
export const VOICED_CLARITY = 0.55;
/** Som precisa passar o ruído da sala por esta margem (dB) para contar. */
export const ON_MARGIN_DB = 12;
/** …e só "desliga" quando cai abaixo desta (histerese: sem piscar). */
export const OFF_MARGIN_DB = 7;
/** Nunca considerar como som algo abaixo disto (sala silenciosíssima). */
export const MIN_SOUND_DB = -62;
/** Tempo ouvindo a sala antes de começar (ruído de fundo). */
export const CALIBRATION_MS = 400;

/**
 * Transforma volume + clareza em quadros classificados, medindo o ruído de
 * fundo da sala nos primeiros 400 ms e acompanhando-o devagar depois
 * (desce rápido, sobe bem devagar: a voz da criança não vira "fundo").
 */
export class SoundAnalyzer {
  private start: number | null = null;
  private calib: number[] = [];
  private floor: number | null = null;
  private on = false;

  get ready() {
    return this.floor !== null;
  }

  get noiseFloor() {
    return this.floor;
  }

  /** `clarity` vem de `detectPitch` (0 se não houve tom). */
  push(t: number, db: number, clarity: number): Frame {
    if (this.start === null) this.start = t;
    if (this.floor === null) {
      this.calib.push(db);
      if (t - this.start >= CALIBRATION_MS) {
        const ord = [...this.calib].sort((a, b) => a - b);
        this.floor = ord[Math.floor(ord.length * 0.3)] ?? db;
      }
      return { t, db, kind: 'silencio', level: 0 };
    }
    const onAt = Math.max(this.floor + ON_MARGIN_DB, MIN_SOUND_DB);
    const offAt = Math.max(this.floor + OFF_MARGIN_DB, MIN_SOUND_DB - 4);
    this.on = this.on ? db >= offAt : db >= onAt;
    if (!this.on) {
      // Fundo: desce depressa, sobe devagar.
      this.floor += db < this.floor ? (db - this.floor) * 0.3 : Math.min((db - this.floor) * 0.02, 0.15);
      return { t, db, kind: 'silencio', level: 0 };
    }
    const level = Math.max(0, Math.min(1, (db - offAt) / 30));
    return { t, db, kind: clarity >= VOICED_CLARITY ? 'voz' : 'sopro', level };
  }

  /** Quadro de silêncio (ex.: enquanto o app fala, para não ouvir a si mesmo). */
  mute(t: number): Frame {
    this.on = false;
    return { t, db: -160, kind: 'silencio', level: 0 };
  }
}

export function accepts(accept: SoundAccept, kind: SoundKind): boolean {
  if (kind === 'silencio') return false;
  return accept === 'som' || accept === kind;
}

/** Intervalo máximo entre quadros (aba em segundo plano não conta tempo). */
const MAX_DT = 100;

/**
 * Som comprido ("aaaa", "mmmm", "sssss") ou sopro: o progresso SOMA o tempo
 * de som e nunca volta para trás (o balão para de encher, não esvazia).
 * Guarda o trecho contínuo mais longo para a fono.
 */
export class SustainTracker {
  totalMs = 0;
  longestMs = 0;
  /** Parte do tempo com voz (vogal, mmm): para a fono ver se houve voz. */
  voicedMs = 0;
  private runMs = 0;
  private gapMs = 0;
  private lastT: number | null = null;

  constructor(
    readonly targetMs: number,
    readonly accept: SoundAccept,
    /** Pausa curta (respirar, tremer a voz) não quebra o trecho contínuo. */
    readonly gapToleranceMs = 250,
  ) {}

  push(f: Frame): { progress: number; done: boolean; active: boolean } {
    const dt = this.lastT === null ? 0 : Math.min(MAX_DT, Math.max(0, f.t - this.lastT));
    this.lastT = f.t;
    const active = accepts(this.accept, f.kind);
    if (active) {
      this.totalMs += dt;
      if (f.kind === 'voz') this.voicedMs += dt;
      this.runMs += dt + (this.gapMs <= this.gapToleranceMs ? this.gapMs : 0);
      this.gapMs = 0;
      this.longestMs = Math.max(this.longestMs, this.runMs);
    } else {
      this.gapMs += dt;
      if (this.gapMs > this.gapToleranceMs) this.runMs = 0;
    }
    const progress = Math.min(1, this.totalMs / this.targetMs);
    return { progress, done: progress >= 1, active };
  }
}

/**
 * Conta "pedacinhos" de som: cada "pa" de "pa-pa-pa" é um começo de som
 * depois de uma pausa ou de uma queda forte de volume (o "p" fecha a boca).
 */
export class BurstCounter {
  count = 0;
  private soundMs = 0;
  private quietMs = 0;
  private inBurst = false;
  private counted = false;
  private peak = -160;
  private lastT: number | null = null;

  constructor(
    /** Som mínimo para contar um pedacinho (tira estalos). */
    readonly minSoundMs = 60,
    /** Pausa mínima entre pedacinhos. */
    readonly minQuietMs = 50,
    /** Queda de volume (dB) que conta como pausa mesmo sem silêncio total. */
    readonly dipDb = 10,
  ) {}

  /** Devolve `true` no quadro em que um pedacinho novo foi contado. */
  push(f: Frame): boolean {
    const dt = this.lastT === null ? 0 : Math.min(MAX_DT, Math.max(0, f.t - this.lastT));
    this.lastT = f.t;
    const loud = f.kind !== 'silencio' && !(this.inBurst && f.db < this.peak - this.dipDb);
    if (loud) {
      this.quietMs = 0;
      if (!this.inBurst) {
        this.inBurst = true;
        this.counted = false;
        this.soundMs = 0;
        this.peak = f.db;
      }
      this.soundMs += dt;
      this.peak = Math.max(this.peak, f.db);
      if (!this.counted && this.soundMs >= this.minSoundMs) {
        this.counted = true;
        this.count++;
        return true;
      }
      return false;
    }
    this.quietMs += dt;
    if (this.inBurst && this.quietMs >= this.minQuietMs) this.inBurst = false;
    return false;
  }
}

export type Utterance = {
  /** Do primeiro som ao último (ms). */
  durationMs: number;
  /** Tempo com voz (vogal, sons sonoros). */
  voicedMs: number;
  /** Pedacinhos de som (aproxima as sílabas). */
  bursts: number;
};

/**
 * Percebe que a criança falou uma palavra ou frase: houve som por pelo menos
 * `minMs` e depois uma pausa de `endSilenceMs` (ou passou de `maxMs`).
 * Não reconhece QUAL palavra foi: isso fica com o adulto.
 */
export class UtteranceDetector {
  private bursts = new BurstCounter();
  private startT: number | null = null;
  private lastSoundT = 0;
  private soundMs = 0;
  private voicedMs = 0;
  private lastT: number | null = null;
  private result: Utterance | null = null;

  constructor(
    readonly minMs = 150,
    readonly endSilenceMs = 700,
    readonly maxMs = 6000,
  ) {}

  get started() {
    return this.startT !== null;
  }

  /** Pedacinhos de som até agora (para acender as palavras enquanto a criança fala). */
  get burstsSoFar() {
    return this.bursts.count;
  }

  push(f: Frame): Utterance | null {
    if (this.result) return this.result;
    const dt = this.lastT === null ? 0 : Math.min(MAX_DT, Math.max(0, f.t - this.lastT));
    this.lastT = f.t;
    this.bursts.push(f);
    if (f.kind !== 'silencio') {
      if (this.startT === null) this.startT = f.t;
      this.lastSoundT = f.t;
      this.soundMs += dt;
      if (f.kind === 'voz') this.voicedMs += dt;
    }
    if (this.startT === null) return null;
    const ended = f.t - this.lastSoundT >= this.endSilenceMs || f.t - this.startT >= this.maxMs;
    if (!ended) return null;
    if (this.soundMs < this.minMs) {
      // Barulhinho solto (tosse, mesa): esquece e continua ouvindo.
      this.reset();
      return null;
    }
    this.result = {
      durationMs: Math.round(this.lastSoundT - this.startT),
      voicedMs: Math.round(this.voicedMs),
      bursts: Math.max(1, this.bursts.count),
    };
    return this.result;
  }

  private reset() {
    this.bursts = new BurstCounter();
    this.startT = null;
    this.soundMs = 0;
    this.voicedMs = 0;
  }
}

type Nivel = 1 | 2 | 3 | 4;
/** Duração do som comprido por nível de apoio (nível 1 = mais fácil). */
export const SUSTAIN_MS_BY_LEVEL: Record<Nivel, number> = { 1: 1000, 2: 1500, 3: 2000, 4: 3000 };
/** Quantas vezes repetir a sílaba ("pa-pa-pa") por nível. */
export const SYLLABLE_REPS_BY_LEVEL: Record<Nivel, number> = { 1: 2, 2: 2, 3: 3, 4: 4 };
/** Sopro: tempo somado de sopro para a vela apagar. */
export const BLOW_MS_BY_LEVEL: Record<Nivel, number> = { 1: 600, 2: 900, 3: 1200, 4: 1600 };

/** Sílabas aproximadas de uma palavra (grupos de vogais): "quero" 2, "acabou" 3. */
export function silabasAprox(palavra: string): number {
  return Math.max(1, (palavra.toLowerCase().match(/[aeiouáéíóúâêôãõà]+/g) ?? []).length);
}

type TrialLike = { skill: string; rating: 'conseguiu' | 'com_ajuda' | 'ainda_nao' | null; createdAt: string };

/** Quantas tentativas recentes de cada habilidade de fala contam para o nível. */
export const SPEECH_WINDOW = 9;

/**
 * Nível dos exercícios de fala, pela PRÁTICA (o microfone não julga a fala):
 * a cada 3 tentativas recentes, o nível sobe um (som mais comprido, mais
 * sílabas, frases maiores). Tentativa que o adulto marcou "Ainda não" não
 * conta, então o nível volta a ficar mais fácil se a fono marcar assim.
 */
export function speechLevels(trials: TrialLike[]): Record<string, Nivel> {
  const porSkill = new Map<string, TrialLike[]>();
  for (const t of [...trials].sort((a, b) => a.createdAt.localeCompare(b.createdAt)))
    porSkill.set(t.skill, [...(porSkill.get(t.skill) ?? []), t]);
  const out: Record<string, Nivel> = {};
  for (const [skill, list] of porSkill) {
    const boas = list.slice(-SPEECH_WINDOW).filter((t) => t.rating !== 'ainda_nao').length;
    out[skill] = Math.min(4, 1 + Math.floor(boas / 3)) as Nivel;
  }
  return out;
}
