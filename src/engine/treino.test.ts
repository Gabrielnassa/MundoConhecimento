import { activitiesOfTrail } from '@/content';
import { Activity } from '@/content/schema';
import {
  MAX_PASSOS_TREINO,
  atividadeDaPalavra,
  diasComTreino,
  ehDiaDeTreino,
  montarTreino,
  semanaDoTreino,
  slugPalavra,
  temTreino,
  type PlanoFala,
} from './treino';

const falar = activitiesOfTrail('falar');
const plano = (p: Partial<PlanoFala>): PlanoFala => ({
  atividades: [],
  palavras: [],
  repeticoes: 1,
  dias: [],
  ...p,
});

describe('Treino da fono', () => {
  it('cada exercício se repete seguido, com "1 de N"', () => {
    const passos = montarTreino(
      plano({ atividades: ['fa-boca-beijo', 'fa-sopro-vela'], repeticoes: 3 }),
      falar,
      'c1',
    );
    expect(passos.map((p) => `${p.activity.id}:${p.vez}/${p.vezes}`)).toEqual([
      'fa-boca-beijo:1/3',
      'fa-boca-beijo:2/3',
      'fa-boca-beijo:3/3',
      'fa-sopro-vela:1/3',
      'fa-sopro-vela:2/3',
      'fa-sopro-vela:3/3',
    ]);
  });

  it('ignora exercícios que não existem e corta treinos longos demais', () => {
    expect(montarTreino(plano({ atividades: ['nao-existe'] }), falar, 'c1')).toEqual([]);
    const muitos = montarTreino(
      plano({ atividades: falar.slice(0, 10).map((a) => a.id), repeticoes: 5 }),
      falar,
      'c1',
    );
    expect(muitos).toHaveLength(MAX_PASSOS_TREINO);
  });

  it('palavra própria vira um "Fale comigo" válido, com sílabas e voz do adulto', () => {
    const a = atividadeDaPalavra({ id: 'boneca', palavra: 'boneca', emoji: '🪆', temVoz: true }, 'c1');
    expect(Activity.safeParse(a).success).toBe(true);
    expect(a.type === 'say-word' && a.say).toEqual({
      word: 'boneca',
      syllables: ['bo', 'ne', 'ca'],
      audio: 'voz-adulto/c1/boneca',
    });
    expect(a.phonemes).toEqual(['b']);
    const semVoz = atividadeDaPalavra({ id: 'pe', palavra: 'pé', emoji: '🦶' }, 'c1');
    expect(semVoz.type === 'say-word' && semVoz.say.audio).toBeFalsy();
  });

  it('dias da semana: vazio = todo dia', () => {
    const quarta = new Date(2026, 11, 9);
    expect(ehDiaDeTreino(plano({ dias: [] }), quarta)).toBe(true);
    expect(ehDiaDeTreino(plano({ dias: [1, 3] }), quarta)).toBe(true);
    expect(ehDiaDeTreino(plano({ dias: [2, 4] }), quarta)).toBe(false);
  });

  it('semana do treino marca o planejado e o feito', () => {
    const s = semanaDoTreino(plano({ dias: [1, 3, 5] }), new Set(['2026-12-07']), new Date(2026, 11, 9));
    expect(s.map((d) => d.semana)).toEqual(['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']);
    expect(s[1]).toMatchObject({ dia: '2026-12-07', planejado: true, feito: true });
    expect(s[3]).toMatchObject({ dia: '2026-12-09', planejado: true, feito: false, hoje: true });
    expect(s[2]!.planejado).toBe(false);
  });

  it('dias com treino: só sessões do treino terminadas', () => {
    const d = new Date(2026, 11, 7, 10).toISOString();
    const dias = diasComTreino([
      { phaseId: 'treino', status: 'concluida', startedAt: d },
      { phaseId: 'treino', status: 'abandonada', startedAt: new Date(2026, 11, 8, 10).toISOString() },
      { phaseId: 'boca', status: 'concluida', startedAt: new Date(2026, 11, 9, 10).toISOString() },
    ]);
    expect([...dias]).toEqual(['2026-12-07']);
  });

  it('ids seguros e treino vazio', () => {
    expect(slugPalavra('Pé de Moleque!')).toBe('pe-de-moleque');
    expect(slugPalavra('🙂')).toBe('palavra');
    expect(temTreino(undefined)).toBe(false);
    expect(temTreino(plano({ palavras: [{ id: 'a', palavra: 'a', emoji: '🅰️' }] }))).toBe(true);
  });
});
