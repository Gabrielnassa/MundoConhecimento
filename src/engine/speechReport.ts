import { SONS } from '@/content/sons';
import { speechLevels } from './speech';
import type { SpeechOutcome } from './types';

/**
 * Evolução da fala para a fono e o responsável (área do adulto).
 * Só números medidos no aparelho e as notas do adulto: nenhum áudio.
 */
export type SpeechReportTrial = Pick<
  SpeechOutcome,
  'target' | 'phonemes' | 'source' | 'soundMs' | 'longestMs' | 'rating'
> & { kind: string; skill: string; trail: string; createdAt: string };

export type SoundRow = {
  id: string;
  label: string;
  exemplo: string;
  tentativas: number;
  /** % das tentativas em que o microfone percebeu a fala (o resto foi pelo toque). */
  microfonePct: number;
  conseguiu: number;
  comAjuda: number;
  aindaNao: number;
  ultima: string;
};

const pct = (n: number, d: number) => (d ? Math.round((100 * n) / d) : 0);
const ultimaData = (ts: SpeechReportTrial[]) => ts.reduce((m, t) => (t.createdAt > m ? t.createdAt : m), '');

/** Uma linha por som treinado (na ordem da lista de sons), só os que já tiveram tentativa. */
export function speechBySound(trials: SpeechReportTrial[]): SoundRow[] {
  return SONS.flatMap((s) => {
    const ts = trials.filter((t) => t.phonemes.includes(s.id));
    if (!ts.length) return [];
    return [
      {
        id: s.id,
        label: s.label,
        exemplo: s.exemplo,
        tentativas: ts.length,
        microfonePct: pct(ts.filter((t) => t.source === 'microfone').length, ts.length),
        conseguiu: ts.filter((t) => t.rating === 'conseguiu').length,
        comAjuda: ts.filter((t) => t.rating === 'com_ajuda').length,
        aindaNao: ts.filter((t) => t.rating === 'ainda_nao').length,
        ultima: ultimaData(ts),
      },
    ];
  });
}

/** Etapas do lugar "Falar" e o "Agora fale!" dos outros lugares. */
export const ETAPAS_FALA = [
  { id: 'boca', nome: 'Boca esperta' },
  { id: 'sopro', nome: 'Soprar' },
  { id: 'sons', nome: 'Sons compridos' },
  { id: 'silabas', nome: 'Sílabas' },
  { id: 'palavras', nome: 'Palavras' },
  { id: 'frases', nome: 'Frases' },
  { id: 'fale-agora', nome: '"Agora fale!" (outros lugares)' },
] as const;

export type SpeechStepRow = {
  id: string;
  nome: string;
  tentativas: number;
  /** Nível atual (1 a 4) do lugar "Falar"; null no "Agora fale!". */
  nivel: number | null;
  /** Trecho contínuo de som mais longo já medido (ms), se o microfone mediu. */
  maiorSomMs: number | null;
  ultima: string;
};

export function speechBySkill(trials: SpeechReportTrial[]): SpeechStepRow[] {
  const falar = trials.filter((t) => t.trail === 'falar');
  const niveis = speechLevels(falar);
  return ETAPAS_FALA.flatMap((e) => {
    const ts =
      e.id === 'fale-agora'
        ? trials.filter((t) => t.kind === 'fale-agora')
        : falar.filter((t) => t.skill === e.id);
    if (!ts.length) return [];
    const medidos = ts.map((t) => t.longestMs).filter((x): x is number => x !== null);
    return [
      {
        id: e.id,
        nome: e.nome,
        tentativas: ts.length,
        nivel: e.id === 'fale-agora' ? null : (niveis[e.id] ?? 1),
        maiorSomMs: medidos.length ? Math.max(...medidos) : null,
        ultima: ultimaData(ts),
      },
    ];
  });
}

/** Números do topo: tentativas, quantas pelo microfone, quantas notas do adulto. */
export function speechSummary(trials: SpeechReportTrial[]) {
  const notas = trials.filter((t) => t.rating !== null);
  return {
    tentativas: trials.length,
    microfonePct: pct(trials.filter((t) => t.source === 'microfone').length, trials.length),
    notas: notas.length,
    conseguiuPct: pct(notas.filter((t) => t.rating === 'conseguiu').length, notas.length),
  };
}
