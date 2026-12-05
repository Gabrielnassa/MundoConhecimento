/**
 * Letras (bastão, maiúsculas) e números como TRAÇOS, na ordem e direção em que
 * são escritos, numa caixa de 100×100. Só usamos M, L, Q e C (coordenadas
 * absolutas) para o amostrador próprio funcionar sem DOM.
 */
const O = 'M50 10 C28 10 20 30 20 50 C20 70 28 90 50 90 C72 90 80 70 80 50 C80 30 72 10 50 10';
const BOWL_P = 'M28 10 L56 10 Q78 10 78 31 Q78 52 56 52 L28 52';

export const GLYPHS: Record<string, string[]> = {
  A: ['M50 10 L20 90', 'M50 10 L80 90', 'M32 60 L68 60'],
  B: [
    'M28 10 L28 90',
    'M28 10 L58 10 Q76 10 76 29 Q76 48 58 48 L28 48',
    'M28 48 L62 48 Q80 48 80 69 Q80 90 62 90 L28 90',
  ],
  C: ['M78 24 Q68 10 52 10 Q22 10 22 50 Q22 90 52 90 Q68 90 78 76'],
  D: ['M26 10 L26 90', 'M26 10 L48 10 Q80 10 80 50 Q80 90 48 90 L26 90'],
  E: ['M28 10 L28 90', 'M28 10 L74 10', 'M28 50 L66 50', 'M28 90 L74 90'],
  F: ['M30 10 L30 90', 'M30 10 L74 10', 'M30 50 L66 50'],
  G: ['M78 24 Q68 10 52 10 Q22 10 22 50 Q22 90 52 90 Q78 90 78 62 L78 54 L56 54'],
  H: ['M26 10 L26 90', 'M74 10 L74 90', 'M26 50 L74 50'],
  I: ['M50 10 L50 90'],
  J: ['M64 10 L64 68 Q64 90 44 90 Q28 90 26 74'],
  K: ['M28 10 L28 90', 'M74 10 L28 56', 'M42 44 L76 90'],
  L: ['M30 10 L30 90 L74 90'],
  M: ['M20 90 L20 10 L50 60 L80 10 L80 90'],
  N: ['M24 90 L24 10 L76 90 L76 10'],
  O: [O],
  P: ['M28 10 L28 90', BOWL_P],
  Q: [O, 'M58 66 L80 92'],
  R: ['M28 10 L28 90', BOWL_P, 'M50 52 L78 90'],
  S: ['M76 22 Q68 10 50 10 Q24 10 24 30 Q24 48 50 50 Q76 52 76 70 Q76 90 50 90 Q30 90 22 78'],
  T: ['M20 10 L80 10', 'M50 10 L50 90'],
  U: ['M24 10 L24 62 Q24 90 50 90 Q76 90 76 62 L76 10'],
  V: ['M20 10 L50 90 L80 10'],
  W: ['M14 10 L32 90 L50 36 L68 90 L86 10'],
  X: ['M22 10 L78 90', 'M78 10 L22 90'],
  Y: ['M22 10 L50 50', 'M78 10 L50 50', 'M50 50 L50 90'],
  Z: ['M22 10 L78 10 L22 90 L78 90'],
  '0': ['M50 10 C30 10 24 30 24 50 C24 70 30 90 50 90 C70 90 76 70 76 50 C76 30 70 10 50 10'],
  '1': ['M34 26 L52 10 L52 90'],
  '2': ['M26 28 Q28 10 50 10 Q74 10 74 32 Q74 50 50 66 L26 90 L76 90'],
  '3': ['M28 18 Q38 10 50 10 Q72 10 72 29 Q72 48 50 48 Q76 48 76 69 Q76 90 50 90 Q34 90 26 80'],
  '4': ['M62 90 L62 10 L22 66 L80 66'],
  '5': ['M72 10 L34 10 L30 46 Q40 40 52 40 Q76 40 76 64 Q76 90 50 90 Q34 90 26 80'],
  '6': ['M70 16 Q60 10 50 10 Q24 10 24 54 Q24 90 50 90 Q76 90 76 66 Q76 44 52 44 Q32 44 25 60'],
  '7': ['M24 10 L76 10 L40 90'],
  '8': [
    'M50 48 Q26 46 26 29 Q26 10 50 10 Q74 10 74 29 Q74 46 50 48 Q22 50 22 70 Q22 90 50 90 Q78 90 78 70 Q78 50 50 48',
  ],
  '9': ['M74 34 Q74 10 50 10 Q26 10 26 32 Q26 54 50 54 Q74 54 74 34 L74 90'],
};

/** Traços de um alvo (letra, número ou "10"), deslocados lado a lado. */
export function strokesFor(target: string): { strokes: string[]; width: number } {
  const chars = target === '10' ? ['1', '0'] : [target];
  const strokes: string[] = [];
  chars.forEach((ch, i) => {
    for (const d of GLYPHS[ch] ?? []) strokes.push(i === 0 ? d : shiftPath(d, i * 100));
  });
  return { strokes, width: chars.length * 100 };
}

function shiftPath(d: string, dx: number): string {
  let isX = true;
  return d.replace(/[MLQC]|-?\d*\.?\d+/g, (tok) => {
    if (/[MLQC]/.test(tok)) {
      isX = true;
      return tok;
    }
    const v = isX ? Number(tok) + dx : Number(tok);
    isX = !isX;
    return String(v);
  });
}
