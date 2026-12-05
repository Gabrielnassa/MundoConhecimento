import { strokesFor } from '@/activities/trace/glyphs';
import { Activity, ACTIVITY_TYPES, TRAIL_IDS } from './schema';
import { ACTIVITIES, RAW_ACTIVITY_FILES, TRAILS, activitiesOfTrail } from './index';

describe('conteúdo', () => {
  it('todas as atividades dos JSON são válidas', () => {
    for (const [trail, list] of Object.entries(RAW_ACTIVITY_FILES)) {
      for (const raw of list) {
        const r = Activity.safeParse(raw);
        if (!r.success)
          throw new Error(`${trail}/${(raw as { id: string }).id}: ${JSON.stringify(r.error.issues)}`);
        expect(r.data.trail).toBe(trail);
      }
    }
  });

  it('ids únicos', () => {
    const ids = ACTIVITIES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('cada trilha tem pelo menos 15 atividades', () => {
    for (const t of TRAIL_IDS) expect(activitiesOfTrail(t).length).toBeGreaterThanOrEqual(15);
  });

  it('toda habilidade das fases tem atividades e toda atividade pertence a uma fase', () => {
    const phaseSkills = new Set(TRAILS.flatMap((t) => t.phases.flatMap((p) => p.skills)));
    for (const s of phaseSkills)
      expect(
        ACTIVITIES.some((a) => a.skill === s),
        s,
      ).toBe(true);
    for (const a of ACTIVITIES) expect(phaseSkills.has(a.skill), a.id).toBe(true);
  });

  it('usa todos os 9 tipos de atividade', () => {
    const types = new Set(ACTIVITIES.map((a) => a.type));
    for (const t of ACTIVITY_TYPES) expect(types.has(t), t).toBe(true);
  });

  it('nenhum texto da criança contém palavras proibidas', () => {
    const json = JSON.stringify(RAW_ACTIVITY_FILES).toLowerCase();
    expect(json).not.toMatch(/errad|incorret|perdeu|game over/);
  });

  it('enunciados curtos (até 8 palavras)', () => {
    for (const a of ACTIVITIES) {
      const words = a.prompt.text.split(/\s+/).filter(Boolean).length;
      expect(words, `${a.id}: "${a.prompt.text}"`).toBeLessThanOrEqual(8);
    }
  });

  it('figurinhas com ids únicos', () => {
    const ids = TRAILS.flatMap((t) => t.phases.map((p) => p.sticker.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('toda letra/número de traçar tem traços desenhados', () => {
    for (const a of ACTIVITIES) {
      if (a.type !== 'trace') continue;
      expect(strokesFor(a.trace.glyph).strokes.length, a.id).toBeGreaterThan(0);
    }
  });
});
