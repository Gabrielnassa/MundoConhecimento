import { describe, expect, it } from 'vitest';
import {
  BurstCounter,
  detectPitch,
  rms,
  silabasAprox,
  SoundAnalyzer,
  speechLevels,
  SustainTracker,
  toDb,
  UtteranceDetector,
  VOICED_CLARITY,
  type Frame,
  type SoundKind,
} from './speech';

const SR = 24000;

function seno(hz: number, n = 1024, amp = 0.3) {
  return Float32Array.from({ length: n }, (_, i) => amp * Math.sin((2 * Math.PI * hz * i) / SR));
}

/** Ruído pseudoaleatório (determinístico). */
function ruido(n = 1024, amp = 0.3, seed = 7) {
  let s = seed;
  return Float32Array.from({ length: n }, () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return amp * (s / 1073741824 - 1);
  });
}

/** Ruído grave (média móvel): parece o vento do sopro no microfone. */
function ruidoGrave(n = 1024, janela = 40) {
  const r = ruido(n + janela, 0.5);
  return Float32Array.from({ length: n }, (_, i) => {
    let s = 0;
    for (let k = 0; k < janela; k++) s += r[i + k] ?? 0;
    return s / janela;
  });
}

/** Quadros a cada 40 ms com o tipo pedido. */
function quadros(spec: [SoundKind, number, number?][], t0 = 0): Frame[] {
  const out: Frame[] = [];
  let t = t0;
  for (const [kind, ms, db = kind === 'silencio' ? -70 : -30] of spec)
    for (let k = 0; k < ms / 40; k++) {
      out.push({ t, db, kind, level: kind === 'silencio' ? 0 : 0.5 });
      t += 40;
    }
  return out;
}

describe('medidas do som', () => {
  it('rms e dB', () => {
    expect(rms(seno(220, 2400, 1))).toBeCloseTo(Math.SQRT1_2, 2);
    expect(toDb(1)).toBe(0);
    expect(toDb(0)).toBeLessThan(-150);
  });

  it('vogal (som periódico) tem tom e clareza alta', () => {
    for (const hz of [110, 220, 330, 500]) {
      const p = detectPitch(seno(hz), SR);
      expect(p).not.toBeNull();
      expect(p!.clarity).toBeGreaterThan(0.9);
      expect(Math.abs(p!.hz - hz) / hz).toBeLessThan(0.03);
    }
  });

  it('voz com um pouco de ruído continua sendo voz', () => {
    const s = seno(260);
    const r = ruido(1024, 0.05);
    const p = detectPitch(
      s.map((x, i) => x + (r[i] ?? 0)),
      SR,
    );
    expect(p!.clarity).toBeGreaterThan(VOICED_CLARITY);
  });

  it('sopro e "sss" (ruído) não passam por voz', () => {
    expect(detectPitch(ruido(), SR)?.clarity ?? 0).toBeLessThan(VOICED_CLARITY);
    expect(detectPitch(ruidoGrave(), SR)?.clarity ?? 0).toBeLessThan(VOICED_CLARITY);
  });

  it('silêncio não tem tom', () => {
    expect(detectPitch(new Float32Array(1024), SR)).toBeNull();
  });
});

describe('SoundAnalyzer: ruído da sala e classificação', () => {
  it('ouve a sala 400 ms antes, depois separa voz, sopro e silêncio', () => {
    const a = new SoundAnalyzer();
    let t = 0;
    for (; t <= 400; t += 40) expect(a.push(t, -65, 0).kind).toBe('silencio');
    expect(a.ready).toBe(true);
    expect(a.noiseFloor).toBeCloseTo(-65, 0);
    expect(a.push((t += 40), -64, 0).kind).toBe('silencio');
    expect(a.push((t += 40), -30, 0.9).kind).toBe('voz');
    expect(a.push((t += 40), -30, 0.1).kind).toBe('sopro');
    // Histerese: cai um pouco e continua "ligado".
    expect(a.push((t += 40), -56, 0.9).kind).toBe('voz');
    expect(a.push(t + 40, -62, 0.9).kind).toBe('silencio');
  });

  it('sala barulhenta sobe o limiar; voz forte ainda conta', () => {
    const a = new SoundAnalyzer();
    for (let t = 0; t <= 440; t += 40) a.push(t, -40, 0);
    expect(a.push(480, -32, 0.9).kind).toBe('silencio');
    expect(a.push(520, -20, 0.9).kind).toBe('voz');
  });

  it('a voz da criança não vira "fundo"', () => {
    const a = new SoundAnalyzer();
    let t = 0;
    for (; t <= 400; t += 40) a.push(t, -65, 0);
    for (let k = 0; k < 100; k++) expect(a.push((t += 40), -30, 0.9).kind).toBe('voz');
    expect(a.noiseFloor!).toBeLessThan(-60);
  });

  it('mute devolve silêncio (o app não ouve a própria voz)', () => {
    const a = new SoundAnalyzer();
    for (let t = 0; t <= 400; t += 40) a.push(t, -65, 0);
    expect(a.mute(440).kind).toBe('silencio');
  });
});

describe('SustainTracker: som comprido', () => {
  it('enche com o som e nunca volta para trás', () => {
    const s = new SustainTracker(1000, 'voz');
    let last = 0;
    for (const f of quadros([
      ['voz', 400],
      ['silencio', 600],
      ['voz', 400],
    ])) {
      const r = s.push(f);
      expect(r.progress).toBeGreaterThanOrEqual(last);
      last = r.progress;
    }
    expect(last).toBeGreaterThan(0.7);
    expect(last).toBeLessThan(1);
    const fim = quadros([['voz', 400]], 2000).map((f) => s.push(f));
    expect(fim.at(-1)!.done).toBe(true);
  });

  it('guarda o trecho contínuo mais longo; pausa curta não quebra', () => {
    const s = new SustainTracker(5000, 'som');
    for (const f of quadros([
      ['voz', 600],
      ['silencio', 120],
      ['voz', 600],
      ['silencio', 800],
      ['sopro', 400],
    ]))
      s.push(f);
    expect(s.longestMs).toBeGreaterThanOrEqual(1200);
    expect(s.longestMs).toBeLessThan(1500);
  });

  it('vela só apaga com sopro; voz não conta', () => {
    const s = new SustainTracker(600, 'sopro');
    for (const f of quadros([['voz', 2000]])) expect(s.push(f).done).toBe(false);
    const r = quadros([['sopro', 800]], 3000).map((f) => s.push(f));
    expect(r.at(-1)!.done).toBe(true);
  });

  it('aba em segundo plano não conta tempo', () => {
    const s = new SustainTracker(1000, 'voz');
    s.push({ t: 0, db: -30, kind: 'voz', level: 1 });
    expect(s.push({ t: 5000, db: -30, kind: 'voz', level: 1 }).done).toBe(false);
  });
});

describe('BurstCounter: pa-pa-pa', () => {
  it('conta cada pedacinho separado por pausa', () => {
    const b = new BurstCounter();
    for (const f of quadros([
      ['voz', 200],
      ['silencio', 80],
      ['voz', 200],
      ['silencio', 80],
      ['voz', 200],
    ]))
      b.push(f);
    expect(b.count).toBe(3);
  });

  it('queda forte de volume (sem silêncio) também separa', () => {
    const b = new BurstCounter();
    for (const f of quadros([
      ['voz', 200, -25],
      ['voz', 80, -40],
      ['voz', 200, -25],
    ]))
      b.push(f);
    expect(b.count).toBe(2);
  });

  it('estalo curto e "aaaa" comprido contam um só', () => {
    const b = new BurstCounter();
    for (const f of quadros([
      ['voz', 40],
      ['silencio', 200],
      ['voz', 1500],
    ]))
      b.push(f);
    expect(b.count).toBe(1);
  });
});

describe('UtteranceDetector: falou uma palavra', () => {
  it('termina depois de uma pausa e conta pedacinhos', () => {
    const u = new UtteranceDetector();
    let res = null;
    for (const f of quadros([
      ['silencio', 400],
      ['voz', 240],
      ['silencio', 80],
      ['voz', 240],
      ['silencio', 800],
    ]))
      res = u.push(f) ?? res;
    expect(res).not.toBeNull();
    expect(res!.bursts).toBe(2);
    expect(res!.voicedMs).toBeGreaterThanOrEqual(400);
    expect(res!.durationMs).toBeGreaterThanOrEqual(500);
  });

  it('barulhinho solto é esquecido e continua ouvindo', () => {
    const u = new UtteranceDetector();
    let res = null;
    for (const f of quadros([
      ['sopro', 80],
      ['silencio', 800],
    ]))
      res = u.push(f) ?? res;
    expect(res).toBeNull();
    expect(u.started).toBe(false);
    for (const f of quadros(
      [
        ['voz', 400],
        ['silencio', 800],
      ],
      2000,
    ))
      res = u.push(f) ?? res;
    expect(res?.bursts).toBe(1);
  });

  it('fala sem parar termina no tempo máximo', () => {
    const u = new UtteranceDetector(150, 700, 2000);
    let res = null;
    for (const f of quadros([['voz', 3000]])) res = u.push(f) ?? res;
    expect(res?.durationMs).toBeGreaterThanOrEqual(1900);
  });
});

describe('speechLevels: nível da fala pela prática', () => {
  const tent = (skill: string, n: number, rating: 'conseguiu' | 'ainda_nao' | null = null, dia = 1) =>
    Array.from({ length: n }, (_, k) => ({
      skill,
      rating,
      createdAt: `2026-01-${String(dia).padStart(2, '0')}T10:${String(k).padStart(2, '0')}:00Z`,
    }));

  it('sobe um nível a cada 3 tentativas, até 4', () => {
    expect(speechLevels([])).toEqual({});
    expect(speechLevels(tent('sons', 2)).sons).toBe(1);
    expect(speechLevels(tent('sons', 3)).sons).toBe(2);
    expect(speechLevels(tent('sons', 6)).sons).toBe(3);
    expect(speechLevels(tent('sons', 20)).sons).toBe(4);
  });

  it('"Ainda não" da fono não conta e o nível volta a ficar fácil', () => {
    const lv = speechLevels([...tent('silabas', 9, null, 1), ...tent('silabas', 6, 'ainda_nao', 2)]);
    expect(lv.silabas).toBe(2);
  });

  it('cada habilidade tem seu nível', () => {
    expect(speechLevels([...tent('sons', 6), ...tent('sopro', 1)])).toEqual({ sons: 3, sopro: 1 });
  });

  it('sílabas aproximadas', () => {
    expect(silabasAprox('quero')).toBe(2);
    expect(silabasAprox('acabou')).toBe(3);
    expect(silabasAprox('água')).toBe(2);
    expect(silabasAprox('o')).toBe(1);
  });
});
