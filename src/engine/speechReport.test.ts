import { describe, expect, it } from 'vitest';
import { buildResearchCsv } from './research';
import { speechBySkill, speechBySound, speechSummary, type SpeechReportTrial } from './speechReport';

const t = (over: Partial<SpeechReportTrial>, min = 0): SpeechReportTrial => ({
  kind: 'sound',
  skill: 'sons',
  trail: 'falar',
  target: 'aaa',
  phonemes: ['a'],
  source: 'toque',
  soundMs: null,
  longestMs: null,
  rating: null,
  createdAt: `2026-03-01T10:${String(min).padStart(2, '0')}:00Z`,
  ...over,
});

describe('evolução da fala', () => {
  const trials = [
    t({ source: 'microfone', soundMs: 1500, longestMs: 1200 }, 1),
    t({ rating: 'conseguiu' }, 2),
    t({ kind: 'syllables', skill: 'silabas', target: 'pa', phonemes: ['p'], rating: 'ainda_nao' }, 3),
    t({ kind: 'fale-agora', skill: 'vocabulario', trail: 'nomes', target: 'Pato', phonemes: ['p'] }, 4),
  ];

  it('por som, na ordem da lista de sons', () => {
    const rows = speechBySound(trials);
    expect(rows.map((r) => r.id)).toEqual(['a', 'p']);
    expect(rows[0]).toMatchObject({ tentativas: 2, microfonePct: 50, conseguiu: 1 });
    expect(rows[1]).toMatchObject({ tentativas: 2, aindaNao: 1, ultima: '2026-03-01T10:04:00Z' });
  });

  it('por etapa: nível do lugar "Falar" e o "Agora fale!" à parte', () => {
    const rows = speechBySkill(trials);
    expect(rows.map((r) => r.id)).toEqual(['sons', 'silabas', 'fale-agora']);
    expect(rows[0]).toMatchObject({ tentativas: 2, nivel: 1, maiorSomMs: 1200 });
    expect(rows[2]).toMatchObject({ tentativas: 1, nivel: null, maiorSomMs: null });
  });

  it('resumo', () => {
    expect(speechSummary(trials)).toEqual({ tentativas: 4, microfonePct: 25, notas: 2, conseguiuPct: 50 });
    expect(speechSummary([])).toEqual({ tentativas: 0, microfonePct: 0, notas: 0, conseguiuPct: 0 });
  });

  it('CSV da pesquisa: fala anônima, sem apelido', () => {
    const csv = buildResearchCsv({
      children: [{ id: 'c1', pseudonym: 'C-AB12', ageBand: '4-5', guardianId: 'g' }],
      sessions: [
        {
          id: 's1',
          childId: 'c1',
          trail: 'falar',
          phaseId: 'sons-compridos',
          startedAt: '2026-03-01T10:00:00Z',
          endedAt: null,
          plannedCount: 5,
          completedCount: 1,
          status: 'concluida',
          abandonedAtIndex: null,
          abandonedActivityId: null,
        },
      ],
      attempts: [],
      speech: [
        {
          ...t({ source: 'microfone', soundMs: 1500.4, longestMs: 1200 }),
          sessionId: 's1',
          childId: 'c1',
          activityId: 'fa-som-a',
          micOn: true,
          voicedMs: 1400,
          bursts: 1,
          supportLevel: 2,
        },
      ],
      guardianId: 'g',
      researchConsent: true,
    });
    expect(csv.linhasFala).toBe(1);
    const [head, row] = csv.fala.trim().split('\r\n');
    expect(head).toContain('percebido_por');
    expect(row).toBe(
      'C-AB12,4-5,S001,2026-03-01,falar,sons,fa-som-a,sound,2,aaa,a,microfone,1,1500,1200,1400,1,',
    );
  });
});
