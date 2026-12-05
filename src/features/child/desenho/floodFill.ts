/**
 * Balde de tinta: pinta a área contígua da cor tocada (preenchimento por
 * linhas). Pixels "parecidos" com a cor tocada também entram, para a borda
 * suavizada dos traços não deixar um contorno branco. Função pura (testada).
 */
export type RGBA = [number, number, number, number];

const parecido = (d: Uint8ClampedArray, i: number, alvo: RGBA, tol: number) =>
  Math.abs(d[i]! - alvo[0]) + Math.abs(d[i + 1]! - alvo[1]) + Math.abs(d[i + 2]! - alvo[2]) <= tol;

/** Pinta a partir de (x, y). Devolve quantos pixels mudaram. */
export function floodFill(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  cor: RGBA,
  tolerancia = 90,
): number {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || y < 0 || x >= width || y >= height) return 0;
  const i0 = (y * width + x) * 4;
  const alvo: RGBA = [data[i0]!, data[i0 + 1]!, data[i0 + 2]!, data[i0 + 3]!];
  // Tocou na mesma cor: nada a fazer.
  if (parecido(data, i0, cor, 8)) return 0;
  const visto = new Uint8Array(width * height);
  const pilha: number[] = [x, y];
  let mudou = 0;
  while (pilha.length) {
    const py = pilha.pop()!;
    let px = pilha.pop()!;
    // Anda para a esquerda até a borda da área.
    while (px >= 0 && !visto[py * width + px] && parecido(data, (py * width + px) * 4, alvo, tolerancia))
      px--;
    px++;
    let cima = false;
    let baixo = false;
    while (px < width) {
      const p = py * width + px;
      if (visto[p] || !parecido(data, p * 4, alvo, tolerancia)) break;
      visto[p] = 1;
      const i = p * 4;
      data[i] = cor[0];
      data[i + 1] = cor[1];
      data[i + 2] = cor[2];
      data[i + 3] = 255;
      mudou++;
      for (const dy of [-1, 1]) {
        const ny = py + dy;
        if (ny < 0 || ny >= height) continue;
        const q = ny * width + px;
        const ok = !visto[q] && parecido(data, q * 4, alvo, tolerancia);
        const antes = dy === -1 ? cima : baixo;
        if (ok && !antes) pilha.push(px, ny);
        if (dy === -1) cima = ok;
        else baixo = ok;
      }
      px++;
    }
  }
  return mudou;
}

/** "#E53935" → [229, 57, 53, 255]. */
export function hexParaRGBA(hex: string): RGBA {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}
