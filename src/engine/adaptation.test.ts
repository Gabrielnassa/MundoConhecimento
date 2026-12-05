import { applyAttempt, closeSession, newSkillProgress, reviewWeight, type SkillProgress } from './adaptation';
import type { AttemptResult } from './types';

function run(p: SkillProgress, results: AttemptResult[], maxLevel: 1 | 2 | 3 | 4 = 4) {
  const changes: (string | null)[] = [];
  for (const r of results) {
    const out = applyAttempt(p, r, maxLevel);
    p = out.progress;
    changes.push(out.change);
  }
  return { p, changes };
}

describe('adaptação da dificuldade', () => {
  const base = () => newSkillProgress('c1', 'contar-ate-5');

  it('começa no nível 1 (mais apoio)', () => {
    expect(base().level).toBe(1);
  });

  it('sobe após 4 acertos sem ajuda em 5', () => {
    const { p, changes } = run(base(), ['correct', 'correct_with_hint', 'correct', 'correct', 'correct']);
    expect(p.level).toBe(2);
    expect(changes[4]).toBe('up');
    expect(p.window).toEqual([]);
  });

  it('não sobe com só 3 acertos sem ajuda em 5', () => {
    const { p } = run(base(), ['correct', 'correct_with_hint', 'correct', 'demonstrated', 'correct']);
    expect(p.level).toBe(1);
  });

  it('desce após 3 acertos com ajuda seguidos', () => {
    let p: SkillProgress = { ...base(), level: 3 };
    ({ p } = run(p, ['correct_with_hint', 'demonstrated', 'correct_with_hint']));
    expect(p.level).toBe(2);
    expect(p.aidedStreak).toBe(0);
  });

  it('um acerto sem ajuda zera a sequência de ajuda', () => {
    let p: SkillProgress = { ...base(), level: 3 };
    ({ p } = run(p, [
      'correct_with_hint',
      'correct_with_hint',
      'correct',
      'correct_with_hint',
      'correct_with_hint',
    ]));
    expect(p.level).toBe(3);
  });

  it('nunca passa do nível máximo nem abaixo de 1', () => {
    let { p } = run(base(), Array(30).fill('correct'), 3);
    expect(p.level).toBe(3);
    ({ p } = run(p, Array(30).fill('demonstrated'), 3));
    expect(p.level).toBe(1);
  });

  it('chega ao nível 4 com acertos consistentes', () => {
    const { p } = run(base(), Array(12).fill('correct'));
    expect(p.level).toBe(4);
  });

  it('respeita limite do adulto (máx. 2 opções = nível 2)', () => {
    const { p } = run(base(), Array(20).fill('correct'), 2);
    expect(p.level).toBe(2);
  });

  it('domina após 80%+ sem ajuda em 3 sessões diferentes', () => {
    let p = base();
    p = closeSession(p, 's1', ['correct', 'correct', 'correct', 'correct', 'correct_with_hint']);
    expect(p.masteredAt).toBeNull();
    p = closeSession(p, 's1', ['correct', 'correct']); // mesma sessão não conta 2x
    p = closeSession(p, 's2', ['correct', 'correct']);
    expect(p.masteredAt).toBeNull();
    p = closeSession(p, 's3', ['correct']); // 1 tentativa só: não conta
    expect(p.masteredAt).toBeNull();
    p = closeSession(p, 's4', ['correct', 'correct', 'correct']);
    expect(p.masteredAt).not.toBeNull();
    expect(p.masterySessionIds).toEqual(['s1', 's2', 's4']);
  });

  it('sessão com menos de 80% não conta para domínio', () => {
    const p = closeSession(base(), 's1', ['correct', 'correct', 'correct_with_hint', 'demonstrated']);
    expect(p.masterySessionIds).toEqual([]);
  });

  it('peso de revisão = acertos com ajuda recentes', () => {
    const { p } = run(base(), ['correct', 'correct_with_hint', 'demonstrated', 'correct']);
    expect(reviewWeight(p)).toBe(2);
  });
});
