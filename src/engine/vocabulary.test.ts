import { activitiesOfTrail, getPhase } from '@/content';
import { TRAIL_IDS, type SupportLevel } from '@/content/schema';
import { migrateSettings } from '@/data/types';
import { seeded } from '@/lib/random';
import { newSkillProgress } from './adaptation';
import { buildReport } from './report';
import { buildSession, PASSOS_PALAVRA } from './session';
import { isScored } from './types';

const nomes = activitiesOfTrail('nomes');
const bichos = getPhase('nomes', 'bichos')!;

function sessao(level: SupportLevel, size: number, seed = 1) {
  const p = { ...newSkillProgress('c', 'nomes-bichos'), level };
  return buildSession({
    phase: bichos,
    trailActivities: nomes,
    progress: { 'nomes-bichos': p },
    size,
    maxLevel: 4,
    rng: seeded(seed),
  });
}

describe('sessão de vocabulário (See and Learn)', () => {
  it.each([1, 2, 3, 4] as const)('nível %i: cada palavra em foco segue a ordem dos passos', (level) => {
    for (let seed = 0; seed < 10; seed++) {
      const s = sessao(level, 5, seed);
      expect(s).toHaveLength(5);
      const comPalavra = s.filter((p) => p.activity.word);
      const palavras = [...new Set(comPalavra.map((p) => p.activity.word))];
      expect(palavras.length).toBeGreaterThanOrEqual(1);
      for (const w of palavras) {
        const passos = comPalavra
          .filter((p) => p.activity.word === w)
          .map((p) => p.activity.id.split('-').at(-1));
        expect(passos).toEqual(PASSOS_PALAVRA[level].slice(0, passos.length));
      }
      // Sempre sobra espaço para uma brincadeira do tema (memória, separar, perguntas).
      expect(s.some((p) => !p.activity.word)).toBe(true);
    }
  });

  it('nível 1 começa parear igual; nunca mostra a palavra escrita', () => {
    const s = sessao(1, 5);
    expect(s[0]?.activity.type).toBe('match');
    expect(s.some((p) => p.activity.type === 'word-read')).toBe(false);
  });

  it('sessões maiores trabalham mais palavras (no máximo 3)', () => {
    const s = sessao(2, 10);
    const palavras = new Set(s.flatMap((p) => (p.activity.word ? [p.activity.word] : [])));
    expect(palavras.size).toBe(3);
  });

  it('fecha com um jogo do tema (memória; separar a partir do nível 2)', () => {
    for (let seed = 0; seed < 10; seed++) {
      expect(sessao(1, 5, seed).at(-1)?.activity.type).toBe('memory');
      expect(['memory', 'sort']).toContain(sessao(2, 5, seed).at(-1)?.activity.type);
    }
    const tipos = new Set(Array.from({ length: 20 }, (_, s) => sessao(3, 6, s).at(-1)?.activity.type));
    expect(tipos).toEqual(new Set(['memory', 'sort']));
  });

  it('respeita o nível mínimo das brincadeiras do tema', () => {
    for (let seed = 0; seed < 10; seed++)
      for (const p of sessao(1, 6, seed)) expect(p.activity.minSupportLevel ?? 1).toBeLessThanOrEqual(1);
  });
});

describe('tipos não avaliados', () => {
  it('"Fale comigo" e memória não entram no %; os outros entram', () => {
    expect(isScored('say-word')).toBe(false);
    expect(isScored('memory')).toBe(false);
    expect(isScored('dance')).toBe(false);
    expect(isScored('puzzle')).toBe(true);
    expect(isScored('hide')).toBe(true);
    expect(isScored('sort')).toBe(true);
    expect(isScored('body-tap')).toBe(true);
    expect(isScored(undefined)).toBe(true);
  });

  it('relatório: contam como atividade, mas não mudam o % sem ajuda', () => {
    const at = (result: 'correct' | 'demonstrated', activityType: string) => ({
      skill: 'nomes-bichos',
      trail: 'nomes',
      result,
      activityType,
      createdAt: new Date().toISOString(),
      sessionId: 's',
    });
    const r = buildReport({
      sessions: [],
      attempts: [at('demonstrated', 'choose-image'), at('correct', 'say-word'), at('correct', 'memory')],
      progress: [],
    });
    expect(r.totalActivities).toBe(3);
    expect(r.unaided30d).toBe(0);
    expect(r.byTrail[0]).toMatchObject({ trail: 'nomes', attempts: 3, unaided: 0 });
  });
});

describe('configurações de versões antigas', () => {
  it('trilha nova entra ligada; as desligadas pelo adulto continuam desligadas', () => {
    const s = migrateSettings('c', { trailsEnabled: ['letras', 'numeros'] });
    expect(s.trailsEnabled).toEqual(['falar', 'nomes', 'letras', 'numeros', 'brincar']);
    expect(s.trailsKnown).toContain('nomes');
  });

  it('quem já tinha "Nomes das coisas" ganha "Brincadeiras" e "Vamos falar" ligadas', () => {
    const s = migrateSettings('c', {
      trailsEnabled: ['letras'],
      trailsKnown: ['nomes', 'primeiros-passos', 'letras', 'numeros', 'dia-a-dia'],
    });
    expect(s.trailsEnabled).toEqual(['falar', 'letras', 'brincar']);
  });

  it('depois de conhecer a trilha, desligar vale', () => {
    const s = migrateSettings('c', { trailsEnabled: ['letras'], trailsKnown: [...TRAIL_IDS] });
    expect(s.trailsEnabled).toEqual(['letras']);
  });

  it('criança nova: todas as trilhas', () => {
    expect(migrateSettings('c').trailsEnabled).toEqual([...TRAIL_IDS]);
  });
});
