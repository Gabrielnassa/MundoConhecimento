import type { Activity, Phase } from '@/content/schema';
import { seeded } from '@/lib/random';
import { newSkillProgress } from './adaptation';
import { buildSession } from './session';
import { expectedSequence, prepareOptions } from './support';

const opt = (id: string) => ({ id, image: `emoji:${id}` });

function choose(id: string, skill: string, extra: Partial<Activity> = {}): Activity {
  return {
    id,
    trail: 'numeros',
    skill,
    type: 'choose-image',
    prompt: { text: 'Toque' },
    options: [opt('a'), opt('b'), opt('c'), opt('d')],
    answer: 'a',
    ...extra,
  } as Activity;
}

const phase: Phase = {
  id: 'fase-1',
  name: 'Fase',
  icon: 'emoji:⭐',
  skills: ['contar'],
  sticker: { id: 'x', image: 'emoji:⭐', name: 'Estrela' },
};

describe('nível de suporte → opções', () => {
  const a = choose('x', 'contar');
  it.each([
    [1, 2],
    [2, 2],
    [3, 3],
    [4, 4],
  ] as const)('nível %i mostra %i opções e sempre inclui a resposta', (level, n) => {
    for (let s = 0; s < 20; s++) {
      const opts = prepareOptions(a, level, seeded(s));
      expect(opts).toHaveLength(n);
      expect(opts.map((o) => o.id)).toContain('a');
    }
  });

  it('distrator escolhido é o primeiro da lista (o mais fácil)', () => {
    const opts = prepareOptions(a, 1, seeded(1));
    expect(opts.map((o) => o.id).sort()).toEqual(['a', 'b']);
  });

  it('sequência: níveis 1–2 usam só as 2 primeiras cenas', () => {
    const seq = {
      id: 'seq',
      trail: 'dia-a-dia',
      skill: 'rotina',
      type: 'sequence',
      prompt: { text: 'Ordem' },
      options: [opt('acordar'), opt('escovar'), opt('cafe')],
      answer: ['acordar', 'escovar', 'cafe'],
    } as Activity;
    const o2 = prepareOptions(seq, 2, seeded(3));
    expect(expectedSequence(seq, o2)).toEqual(['acordar', 'escovar']);
    const o4 = prepareOptions(seq, 4, seeded(3));
    expect(expectedSequence(seq, o4)).toEqual(['acordar', 'escovar', 'cafe']);
  });
});

describe('montagem da sessão', () => {
  const acts = [
    choose('n1', 'contar'),
    choose('n2', 'contar'),
    choose('n3', 'contar'),
    choose('r1', 'revisar'),
  ];

  it('tem o tamanho pedido e só atividades da fase (sem progresso anterior)', () => {
    const s = buildSession({
      phase,
      trailActivities: acts,
      progress: {},
      size: 5,
      maxLevel: 4,
      rng: seeded(7),
    });
    expect(s).toHaveLength(5);
    expect(s.every((p) => p.activity.skill === 'contar')).toBe(true);
    expect(s.every((p) => p.supportLevel === 1 && p.delayedHint)).toBe(true);
  });

  it('nunca repete a mesma atividade duas vezes seguidas', () => {
    for (let seed = 0; seed < 50; seed++) {
      const s = buildSession({
        phase,
        trailActivities: acts,
        progress: {},
        size: 10,
        maxLevel: 4,
        rng: seeded(seed),
      });
      for (let i = 1; i < s.length; i++) expect(s[i]!.activity.id).not.toBe(s[i - 1]!.activity.id);
    }
  });

  it('inclui 1 revisão de habilidade com acertos com ajuda', () => {
    const rev = {
      ...newSkillProgress('c', 'revisar'),
      recent: ['demonstrated', 'correct_with_hint'] as const,
    };
    const s = buildSession({
      phase,
      trailActivities: acts,
      progress: { revisar: { ...rev, recent: [...rev.recent] } },
      size: 5,
      maxLevel: 4,
      rng: seeded(2),
    });
    expect(s.filter((p) => p.review)).toHaveLength(1);
    expect(s[0]!.review).toBe(false);
  });

  it('usa o nível de suporte de cada habilidade (limitado pelo adulto)', () => {
    const s = buildSession({
      phase,
      trailActivities: acts,
      progress: { contar: { ...newSkillProgress('c', 'contar'), level: 4 } },
      size: 3,
      maxLevel: 3,
      rng: seeded(1),
    });
    expect(s.every((p) => p.supportLevel === 3 && p.options.length === 3 && !p.delayedHint)).toBe(true);
  });

  it('respeita minSupportLevel', () => {
    const hard = choose('dificil', 'contar', { minSupportLevel: 3 });
    const s = buildSession({
      phase,
      trailActivities: [...acts, hard],
      progress: {},
      size: 10,
      maxLevel: 4,
      rng: seeded(9),
    });
    expect(s.some((p) => p.activity.id === 'dificil')).toBe(false);
  });
});
