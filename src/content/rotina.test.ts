import { PASSOS_ROTINA, ROTINA_PADRAO, agoraEDepois, feitosHoje, passosDaRotina } from './rotina';

describe('Minha rotina', () => {
  it('passos na ordem do dia, ignorando ids desconhecidos', () => {
    expect(passosDaRotina(['dormir', 'xyz', 'acordar']).map((p) => p.id)).toEqual(['acordar', 'dormir']);
    expect(passosDaRotina(ROTINA_PADRAO)).toHaveLength(ROTINA_PADRAO.length);
  });

  it('agora é o primeiro não feito; depois, o seguinte', () => {
    const p = passosDaRotina(['acordar', 'escovar', 'cafe']);
    expect(agoraEDepois(p, [])).toMatchObject({ agora: { id: 'acordar' }, depois: { id: 'escovar' } });
    expect(agoraEDepois(p, ['acordar', 'escovar'])).toMatchObject({ agora: { id: 'cafe' }, depois: null });
    expect(agoraEDepois(p, ['acordar', 'escovar', 'cafe'])).toEqual({ agora: null, depois: null });
  });

  it('no dia seguinte a rotina começa de novo', () => {
    expect(feitosHoje({ dia: '2026-12-04', feitos: ['acordar'] }, '2026-12-05')).toEqual([]);
    expect(feitosHoje({ dia: '2026-12-05', feitos: ['acordar'] }, '2026-12-05')).toEqual(['acordar']);
  });

  it('ids únicos e textos curtos', () => {
    expect(new Set(PASSOS_ROTINA.map((p) => p.id)).size).toBe(PASSOS_ROTINA.length);
    for (const p of PASSOS_ROTINA) expect(p.texto.split(' ').length).toBeLessThanOrEqual(4);
  });
});
