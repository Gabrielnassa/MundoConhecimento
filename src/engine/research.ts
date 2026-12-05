/**
 * Exportação para a pesquisa do TCC (seção 11 do SPEC). Só dados anônimos:
 * código pseudônimo e faixa de idade; NUNCA apelido, e-mail ou ids do banco.
 * Ficam de fora: perfis de demonstração, crianças de outros responsáveis e
 * tudo quando o responsável não aceitou a pesquisa. Ver docs/metricas.md.
 */
export type ResearchChild = {
  id: string;
  pseudonym: string;
  ageBand: string;
  demo?: boolean;
  guardianId: string | null;
};
export type ResearchSession = {
  id: string;
  childId: string;
  trail: string;
  phaseId: string;
  startedAt: string;
  endedAt: string | null;
  plannedCount: number;
  completedCount: number;
  status: string;
  abandonedAtIndex: number | null;
  abandonedActivityId: string | null;
};
export type ResearchAttempt = {
  sessionId: string;
  childId: string;
  activityId: string;
  activityType: string;
  skill: string;
  trail: string;
  supportLevel: number;
  result: string;
  errorsBeforeCorrect: number;
  responseTimeMs: number;
  review: boolean;
  createdAt: string;
};
/** Tentativa de fala: alvo, números medidos no aparelho e a nota do adulto (sem áudio). */
export type ResearchSpeech = {
  sessionId: string;
  childId: string;
  activityId: string;
  kind: string;
  skill: string;
  trail: string;
  target: string;
  phonemes: string[];
  source: string;
  micOn: boolean;
  soundMs: number | null;
  longestMs: number | null;
  voicedMs: number | null;
  bursts: number | null;
  rating: string | null;
  supportLevel: number;
  createdAt: string;
};
export type ResearchSus = { respondentRole: string; answers: number[]; score: number; createdAt: string };

export function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n\r;]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

export function toCsv(header: string[], rows: unknown[][]): string {
  return [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

const day = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Quem entra na pesquisa. */
export function eligibleChildren(children: ResearchChild[], guardianId: string, researchConsent: boolean) {
  if (!researchConsent) return [];
  return children.filter((c) => !c.demo && c.guardianId === guardianId);
}

export function buildResearchCsv(input: {
  children: ResearchChild[];
  sessions: ResearchSession[];
  attempts: ResearchAttempt[];
  speech?: ResearchSpeech[];
  guardianId: string;
  researchConsent: boolean;
}) {
  const kids = new Map(
    eligibleChildren(input.children, input.guardianId, input.researchConsent).map((c) => [c.id, c]),
  );
  // Sessões numeradas por criança (S001, S002…) em vez do id do banco.
  const sessions = input.sessions
    .filter((s) => kids.has(s.childId))
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const sessionCode = new Map<string, string>();
  const perChild = new Map<string, number>();
  for (const s of sessions) {
    const n = (perChild.get(s.childId) ?? 0) + 1;
    perChild.set(s.childId, n);
    sessionCode.set(s.id, `S${String(n).padStart(3, '0')}`);
  }

  const sessoes = toCsv(
    [
      'pseudonimo',
      'faixa_idade',
      'sessao',
      'data',
      'trilha',
      'fase',
      'planejadas',
      'feitas',
      'situacao',
      'parou_na_posicao',
      'parou_na_atividade',
      'duracao_min',
    ],
    sessions.map((s) => {
      const c = kids.get(s.childId)!;
      const dur = s.endedAt
        ? Math.round((new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime()) / 6000) / 10
        : '';
      return [
        c.pseudonym,
        c.ageBand,
        sessionCode.get(s.id),
        day(s.startedAt),
        s.trail,
        s.phaseId,
        s.plannedCount,
        s.completedCount,
        s.status,
        s.abandonedAtIndex === null ? '' : s.abandonedAtIndex + 1,
        s.abandonedActivityId ?? '',
        dur,
      ];
    }),
  );

  const attempts = input.attempts
    .filter((a) => kids.has(a.childId) && sessionCode.has(a.sessionId))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const tentativas = toCsv(
    [
      'pseudonimo',
      'faixa_idade',
      'sessao',
      'data',
      'trilha',
      'habilidade',
      'atividade',
      'tipo',
      'nivel_suporte',
      'resultado',
      'erros_antes_do_acerto',
      'tempo_resposta_ms',
      'revisao',
    ],
    attempts.map((a) => {
      const c = kids.get(a.childId)!;
      return [
        c.pseudonym,
        c.ageBand,
        sessionCode.get(a.sessionId),
        day(a.createdAt),
        a.trail,
        a.skill,
        a.activityId,
        a.activityType,
        a.supportLevel,
        a.result,
        a.errorsBeforeCorrect,
        Math.round(a.responseTimeMs),
        a.review ? 1 : 0,
      ];
    }),
  );

  const falas = (input.speech ?? [])
    .filter((f) => kids.has(f.childId) && sessionCode.has(f.sessionId))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const fala = toCsv(
    [
      'pseudonimo',
      'faixa_idade',
      'sessao',
      'data',
      'trilha',
      'habilidade',
      'atividade',
      'tipo',
      'nivel_suporte',
      'alvo',
      'sons',
      'percebido_por',
      'microfone_ligado',
      'som_ms',
      'trecho_maior_ms',
      'voz_ms',
      'pedacinhos',
      'nota_adulto',
    ],
    falas.map((f) => {
      const c = kids.get(f.childId)!;
      return [
        c.pseudonym,
        c.ageBand,
        sessionCode.get(f.sessionId),
        day(f.createdAt),
        f.trail,
        f.skill,
        f.activityId,
        f.kind,
        f.supportLevel,
        f.target,
        f.phonemes.join(' '),
        f.source,
        f.micOn ? 1 : 0,
        f.soundMs === null ? '' : Math.round(f.soundMs),
        f.longestMs === null ? '' : Math.round(f.longestMs),
        f.voicedMs === null ? '' : Math.round(f.voicedMs),
        f.bursts ?? '',
        f.rating ?? '',
      ];
    }),
  );
  return {
    sessoes,
    tentativas,
    fala,
    criancas: kids.size,
    linhas: attempts.length,
    linhasFala: falas.length,
  };
}

export function buildSusCsv(rows: ResearchSus[]): string {
  return toCsv(
    ['papel', 'data', ...Array.from({ length: 10 }, (_, i) => `q${i + 1}`), 'pontuacao_sus'],
    rows.map((r) => [r.respondentRole, day(r.createdAt), ...r.answers, r.score]),
  );
}

/** Pontuação SUS (Brooke, 1996): ímpares (x−1), pares (5−x), soma × 2,5 → 0 a 100. */
export function susScore(answers: number[]): number {
  if (answers.length !== 10 || answers.some((a) => !Number.isInteger(a) || a < 1 || a > 5))
    throw new Error('SUS precisa de 10 respostas de 1 a 5');
  const sum = answers.reduce((s, a, i) => s + (i % 2 === 0 ? a - 1 : 5 - a), 0);
  return sum * 2.5;
}
