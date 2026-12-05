import { TRAILS, getActivity } from '@/content';
import {
  ACHIEVEMENTS,
  completedTrails,
  earnedAchievements,
  newAchievements,
  type AchievementInput,
} from './achievements';

const base = (over: Partial<AchievementInput> = {}): AchievementInput => ({
  attempts: [],
  sessions: [],
  stickers: [],
  playDays: 0,
  trails: TRAILS,
  typeOf: (id) => getActivity(id)?.type,
  ...over,
});
const at = (activityId: string, skill = 'x') => ({ activityId, skill, createdAt: '2026-12-01T10:00:00Z' });

describe('conquistas (só positivas)', () => {
  it('nenhuma conquista para quem ainda não brincou', () => {
    expect(earnedAchievements(base())).toEqual([]);
  });

  it('primeira estrela, primeiro traçado e contou até 10', () => {
    const ids = earnedAchievements(
      base({ attempts: [at('le-tracar-a', 'tracar-vogais'), at('nu-contar10-001', 'contar-ate-10')] }),
    ).map((a) => a.id);
    expect(ids).toEqual(expect.arrayContaining(['primeira-estrela', 'primeiro-tracado', 'contou-ate-10']));
    expect(ids).not.toContain('cem-estrelas');
  });

  it('trilha completa só quando todas as fases foram concluídas', () => {
    const t = TRAILS[0]!;
    const sessions = t.phases.map((p) => ({ status: 'concluida', phaseId: p.id, trail: t.id }));
    expect(completedTrails(base({ sessions: sessions.slice(1) }))).toEqual([]);
    expect(completedTrails(base({ sessions }))).toEqual([t.id]);
  });

  it('conquistas novas = ganhas e ainda não vistas', () => {
    const i = base({ attempts: [at('qualquer')], stickers: ['fig-polvo'] });
    expect(newAchievements(i, ['primeira-estrela']).map((a) => a.id)).toEqual(['primeira-figurinha']);
  });

  it('ids únicos e todas com frase', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) expect(a.speak.text.length).toBeGreaterThan(0);
  });
});
