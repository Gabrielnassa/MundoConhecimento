import { describe, expect, it } from 'vitest';
import { floodFill, hexParaRGBA } from './floodFill';

/** Imagem 10×10 branca com uma linha preta vertical em x = 5. */
function folha() {
  const w = 10;
  const h = 10;
  const d = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let y = 0; y < h; y++) {
    const i = (y * w + 5) * 4;
    d[i] = d[i + 1] = d[i + 2] = 0;
  }
  return { d, w, h };
}
const cor = (d: Uint8ClampedArray, x: number, y: number) => [
  ...d.slice((y * 10 + x) * 4, (y * 10 + x) * 4 + 3),
];

describe('balde de tinta', () => {
  it('pinta só o lado tocado, sem passar da linha', () => {
    const { d, w, h } = folha();
    const n = floodFill(d, w, h, 1, 1, hexParaRGBA('#E53935'));
    expect(n).toBe(50);
    expect(cor(d, 0, 9)).toEqual([229, 57, 53]);
    expect(cor(d, 5, 3)).toEqual([0, 0, 0]);
    expect(cor(d, 8, 3)).toEqual([255, 255, 255]);
  });

  it('tocar na mesma cor ou fora da folha não muda nada', () => {
    const { d, w, h } = folha();
    expect(floodFill(d, w, h, 1, 1, [255, 255, 255, 255])).toBe(0);
    expect(floodFill(d, w, h, -1, 3, [0, 0, 255, 255])).toBe(0);
  });

  it('pinta a própria linha quando toca nela', () => {
    const { d, w, h } = folha();
    expect(floodFill(d, w, h, 5, 0, [0, 0, 255, 255])).toBe(10);
  });
});
