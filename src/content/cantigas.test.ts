import { describe, expect, it } from 'vitest';
import { CANTIGAS, NOTA, duracao, eventoNoTempo, eventosDa } from './cantigas';

describe('cantigas', () => {
  it.each(CANTIGAS.map((c) => [c.id, c] as const))('%s: notas conhecidas, sílabas e duração boa', (_, c) => {
    for (const linha of c.linhas) {
      expect(linha.silabas.length).toBeGreaterThan(0);
      for (const s of linha.silabas) {
        expect(NOTA[s.nota], `${c.id}: ${s.texto} ${s.nota}`).toBeDefined();
        expect(s.tempos).toBeGreaterThan(0);
        expect(s.texto.trim()).not.toBe('');
      }
    }
    const d = duracao(eventosDa(c));
    expect(d).toBeGreaterThan(10);
    expect(d).toBeLessThan(150);
  });

  it('o sítio do vovô tem os bichos e os sons', () => {
    const texto = CANTIGAS.find((c) => c.id === 'sitio')!
      .linhas.flatMap((l) => l.silabas.map((s) => s.texto))
      .join(' ');
    expect(texto).toContain('qui- nha');
    expect(texto).toContain('mi- au');
    expect(texto).toContain('quá');
  });

  it('acha a sílaba que toca em cada momento; mais devagar dura mais', () => {
    const c = CANTIGAS[0]!;
    const ev = eventosDa(c);
    expect(eventoNoTempo(ev, -1)).toBe(-1);
    expect(eventoNoTempo(ev, 0)).toBe(0);
    expect(eventoNoTempo(ev, ev[3]!.inicio + 0.01)).toBe(3);
    expect(eventoNoTempo(ev, 999)).toBe(ev.length - 1);
    expect(duracao(eventosDa(c, 0.75))).toBeGreaterThan(duracao(ev));
  });
});
