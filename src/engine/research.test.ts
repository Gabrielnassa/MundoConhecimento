import {
  buildResearchCsv,
  buildSusCsv,
  csvCell,
  susScore,
  type ResearchAttempt,
  type ResearchChild,
  type ResearchSession,
} from './research';

const G = 'guardiao';
const kids: ResearchChild[] = [
  { id: 'c1', pseudonym: 'C-AB12', ageBand: '6-7', guardianId: G },
  { id: 'c2', pseudonym: 'C-DEMO', ageBand: '4-5', guardianId: G, demo: true },
  { id: 'c3', pseudonym: 'C-OUTRO', ageBand: '8-10', guardianId: 'outro' },
];
const sessions: ResearchSession[] = ['c1', 'c2', 'c3'].map((childId, i) => ({
  id: `s${i}`,
  childId,
  trail: 'numeros',
  phaseId: 'contar-5',
  startedAt: '2026-12-04T13:00:00.000Z',
  endedAt: '2026-12-04T13:04:30.000Z',
  plannedCount: 5,
  completedCount: 5,
  status: 'concluida',
  abandonedAtIndex: null,
  abandonedActivityId: null,
}));
const attempts: ResearchAttempt[] = sessions.map((s) => ({
  sessionId: s.id,
  childId: s.childId,
  activityId: 'nu-contar-001',
  activityType: 'count-tap',
  skill: 'contar-ate-5',
  trail: 'numeros',
  supportLevel: 2,
  result: 'correct',
  errorsBeforeCorrect: 0,
  responseTimeMs: 3210.4,
  review: false,
  createdAt: '2026-12-04T13:01:00.000Z',
}));

describe('exportação da pesquisa', () => {
  it('sem aceite da pesquisa: nada é exportado', () => {
    const r = buildResearchCsv({ children: kids, sessions, attempts, guardianId: G, researchConsent: false });
    expect(r.linhas).toBe(0);
    expect(r.tentativas.trim().split('\r\n')).toHaveLength(1);
  });

  it('só a criança elegível: sem demonstração e sem crianças de outros responsáveis', () => {
    const r = buildResearchCsv({ children: kids, sessions, attempts, guardianId: G, researchConsent: true });
    expect(r.criancas).toBe(1);
    expect(r.tentativas).toContain('C-AB12');
    expect(r.tentativas).not.toContain('C-DEMO');
    expect(r.tentativas).not.toContain('C-OUTRO');
  });

  it('não tem apelido nem ids do banco; sessão vira S001', () => {
    const named = kids.map((k) => ({ ...k, nickname: 'Gabi' }));
    const r = buildResearchCsv({ children: named, sessions, attempts, guardianId: G, researchConsent: true });
    const all = r.tentativas + r.sessoes;
    expect(all).not.toMatch(/Gabi|guardiao|\bc1\b|\bs0\b/);
    expect(r.sessoes).toContain('S001');
    expect(r.sessoes.split('\r\n')[1]).toContain(',4.5');
    expect(r.tentativas.split('\r\n')[1]).toContain(',3210,');
  });

  it('células com vírgula ou aspas são escapadas', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('diz "oi"')).toBe('"diz ""oi"""');
  });
});

describe('SUS', () => {
  it('pontuação: tudo neutro = 50; melhor caso = 100; pior = 0', () => {
    expect(susScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3])).toBe(50);
    expect(susScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1])).toBe(100);
    expect(susScore([1, 5, 1, 5, 1, 5, 1, 5, 1, 5])).toBe(0);
  });
  it('recusa respostas inválidas', () => {
    expect(() => susScore([3, 3])).toThrow();
    expect(() => susScore([0, 3, 3, 3, 3, 3, 3, 3, 3, 3])).toThrow();
  });
  it('CSV do SUS', () => {
    const csv = buildSusCsv([
      {
        respondentRole: 'professor',
        answers: [4, 2, 4, 2, 4, 2, 4, 2, 4, 2],
        score: 75,
        createdAt: '2026-12-04T13:00:00Z',
      },
    ]);
    expect(csv.split('\r\n')[1]).toBe('professor,2026-12-04,4,2,4,2,4,2,4,2,4,2,75');
  });
});
