/**
 * Relatório dos pais (aba "Relatório" da área dos pais): a semana em frases
 * simples, as palavras que a criança tentou falar e o que fazer junto em casa.
 * Funções puras, testadas em parentReport.test.ts.
 */
import type { SkillProgress } from './adaptation';
import { sessionMs, type ReportAttempt, type ReportSession } from './report';

export type ParentTrial = { target: string; createdAt: string; kind: string };

const DAY = 86_400_000;
const diaLocal = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export type DiaBrincou = { data: Date; brincou: boolean };

/** Os últimos 7 dias (o mais antigo primeiro, hoje por último): brincou ou não. */
export function ultimos7Dias(attempts: { createdAt: string }[], now = new Date()): DiaBrincou[] {
  const dias = new Set(attempts.map((a) => diaLocal(new Date(a.createdAt))));
  return Array.from({ length: 7 }, (_, i) => {
    const data = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    return { data, brincou: dias.has(diaLocal(data)) };
  });
}

export type PalavraFalada = { texto: string; vezes: number; ultima: string };

/**
 * Palavras e frases que a criança tentou falar nos últimos 30 dias, da mais
 * recente para a mais antiga, sem repetir (maiúsculas não contam).
 */
export function palavrasFaladas(trials: ParentTrial[], now = new Date(), max = 12): PalavraFalada[] {
  const porTexto = new Map<string, PalavraFalada>();
  for (const t of trials) {
    if (!t.target.trim() || now.getTime() - new Date(t.createdAt).getTime() > 30 * DAY) continue;
    const chave = t.target.trim().toLowerCase();
    const atual = porTexto.get(chave);
    if (!atual) porTexto.set(chave, { texto: t.target.trim(), vezes: 1, ultima: t.createdAt });
    else {
      atual.vezes++;
      if (t.createdAt > atual.ultima) atual.ultima = t.createdAt;
    }
  }
  return [...porTexto.values()].sort((a, b) => b.ultima.localeCompare(a.ultima)).slice(0, max);
}

/** Resumo dos últimos 7 dias, para as frases do topo do relatório. */
export function parentSummary(input: {
  sessions: ReportSession[];
  attempts: ReportAttempt[];
  trials: ParentTrial[];
  progress: SkillProgress[];
  now?: Date;
}) {
  const now = input.now ?? new Date();
  const dias = ultimos7Dias([...input.attempts, ...input.trials], now);
  const inicio = dias[0]!.data.getTime();
  const naSemana = (iso: string) => new Date(iso).getTime() >= inicio;
  const minutos = input.sessions
    .filter((s) => naSemana(s.startedAt))
    .reduce((m, s) => m + sessionMs(s, now) / 60_000, 0);
  return {
    dias,
    semana: {
      dias: dias.filter((d) => d.brincou).length,
      minutos: Math.round(minutos),
      atividades: input.attempts.filter((a) => naSemana(a.createdAt)).length,
      falas: input.trials.filter((t) => naSemana(t.createdAt)).length,
    },
    /** Habilidades que viraram "já sabe" nos últimos 14 dias. */
    novidades: input.progress
      .filter((p) => p.masteredAt && now.getTime() - new Date(p.masteredAt).getTime() <= 14 * DAY)
      .map((p) => p.skill),
    palavras: palavrasFaladas(input.trials, now),
  };
}

export type ParentSummary = ReturnType<typeof parentSummary>;
