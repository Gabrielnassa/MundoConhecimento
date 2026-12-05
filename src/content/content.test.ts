import { BODY_NAMES, BODY_REGIONS, BODY_VIEWBOX, larguraMinima, menorArea } from '@/activities/bodyParts';
import { strokesFor } from '@/activities/trace/glyphs';
import { Activity, ACTIVITY_TYPES, BODY_PARTS, DRESS_PIECES, TRAIL_IDS } from './schema';
import { podeVestir, ROUPAS, type Roupa } from './roupas';
import { ACTIVITIES, RAW_ACTIVITY_FILES, TRAILS, activitiesOfTrail } from './index';
import vocabulario from './vocabulario.json';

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

  it('usa todos os tipos de atividade', () => {
    const types = new Set(ACTIVITIES.map((a) => a.type));
    for (const t of ACTIVITY_TYPES) expect(types.has(t), t).toBe(true);
  });

  it('roupas do Vista-se: catálogo igual ao esquema e sempre dá para vestir tudo', () => {
    expect(Object.keys(ROUPAS).sort()).toEqual([...DRESS_PIECES].sort());
    for (const a of ACTIVITIES) {
      if (a.type !== 'dress') continue;
      const pecas = a.dress.pieces as Roupa[];
      const vestidas: Roupa[] = [];
      while (vestidas.length < pecas.length) {
        const prox = pecas.find((p) => !vestidas.includes(p) && podeVestir(p, vestidas, pecas));
        expect(prox, `${a.id}: nenhuma peça pode ser vestida`).toBeDefined();
        vestidas.push(prox!);
      }
    }
  });

  it('livrinho: a frase da página fala da figura que a pergunta pede', () => {
    const sem = (t: string) =>
      t
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    for (const a of ACTIVITIES) {
      if (a.type !== 'scene') continue;
      const certa = a.options.find((o) => o.id === a.answer);
      expect(sem(a.scene.story), a.id).toContain(sem(certa?.text ?? a.answer));
    }
  });

  it('livrinho: frase da página curta (até 8 palavras)', () => {
    for (const a of ACTIVITIES) {
      if (a.type !== 'scene') continue;
      expect(a.scene.story.split(/\s+/).length, a.id).toBeLessThanOrEqual(8);
    }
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

  it('vocabulário: sílabas formam a palavra e ids não se repetem', () => {
    const so = (t: string) => t.replace(/[^\p{L}]/gu, '');
    const ids = vocabulario.temas.flatMap((t) => t.palavras.map((w) => w.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of vocabulario.temas)
      for (const w of t.palavras) expect(so(w.silabas), w.id).toBe(so(w.nome));
  });

  it('esquema corporal: toda parte tem área de toque e nome, sem sobreposição', () => {
    for (const [view, parts] of Object.entries(BODY_PARTS)) {
      const vb = BODY_VIEWBOX[view as keyof typeof BODY_VIEWBOX];
      const rects = parts.flatMap((p) => {
        expect(BODY_NAMES[p], p).toBeTruthy();
        const rs = BODY_REGIONS[p] ?? [];
        expect(rs.length, p).toBeGreaterThan(0);
        return rs.map((r) => ({ p, ...r }));
      });
      for (const r of rects) {
        // Na largura mínima da figura, toda área tem ≥ 64 px.
        expect(menorArea(view as 'rosto') * (larguraMinima(view as 'rosto') / vb.w)).toBeGreaterThanOrEqual(
          64,
        );
        expect(larguraMinima(view as 'rosto'), 'cabe num celular de 360 px').toBeLessThanOrEqual(328);
        expect(r.x >= 0 && r.y >= 0 && r.x + r.w <= vb.w && r.y + r.h <= vb.h, r.p).toBe(true);
        for (const o of rects) {
          if (o === r) continue;
          const sobrepoe = r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h;
          expect(sobrepoe, `${r.p} × ${o.p}`).toBe(false);
        }
      }
    }
  });
});
