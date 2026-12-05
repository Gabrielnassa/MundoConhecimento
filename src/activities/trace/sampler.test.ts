import { GLYPHS, strokesFor } from './glyphs';
import { advance, isStrokeDone, pathLength, samplePath } from './sampler';

describe('traçado', () => {
  it('tem todas as letras A–Z e números 0–9', () => {
    for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789')
      expect(GLYPHS[ch]?.length, ch).toBeGreaterThan(0);
  });

  it('todos os traços ficam dentro da caixa e têm comprimento', () => {
    for (const [ch, strokes] of Object.entries(GLYPHS)) {
      for (const d of strokes) {
        const pts = samplePath(d);
        expect(pts.length, ch).toBeGreaterThan(5);
        expect(pathLength(pts), ch).toBeGreaterThan(15);
        for (const p of pts) {
          expect(p.x, ch).toBeGreaterThanOrEqual(0);
          expect(p.x, ch).toBeLessThanOrEqual(100);
          expect(p.y, ch).toBeGreaterThanOrEqual(0);
          expect(p.y, ch).toBeLessThanOrEqual(100);
        }
      }
    }
  });

  it('"10" vira os traços do 1 e do 0 lado a lado', () => {
    const { strokes, width } = strokesFor('10');
    expect(width).toBe(200);
    expect(strokes).toHaveLength(2);
    const zero = samplePath(strokes[1]!);
    expect(Math.min(...zero.map((p) => p.x))).toBeGreaterThan(100);
  });

  it('seguir o caminho com o dedo completa o traço', () => {
    const pts = samplePath('M50 10 L50 90');
    let prog = 0;
    for (let y = 10; y <= 90; y += 4) prog = advance(pts, prog, { x: 52, y }, 14);
    expect(isStrokeDone(pts, prog)).toBe(true);
  });

  it('pular direto para o fim não conta (precisa seguir a direção)', () => {
    const pts = samplePath('M50 10 L50 90');
    expect(advance(pts, 0, { x: 50, y: 90 }, 14)).toBe(0);
  });

  it('desviar um pouco é tolerado; longe demais só não avança', () => {
    const pts = samplePath('M50 10 L50 90');
    expect(advance(pts, 0, { x: 60, y: 20 }, 14)).toBeGreaterThan(0);
    expect(advance(pts, 3, { x: 90, y: 20 }, 14)).toBe(3);
  });
});
