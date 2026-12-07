/**
 * Treino da fono (inspirado no SofiaFala/USP): a fono monta, para cada
 * criança, um treino com os exercícios do lugar "Vamos falar" (boca, sopro,
 * sons, sílabas, palavras, frases) e palavras próprias, quantas vezes cada um
 * se repete e em que dias da semana. A criança vê "Treino de hoje" no lugar
 * "Vamos falar". Lógica pura (testada em `treino.test.ts`).
 */
import type { Activity, Phase } from '@/content/schema';
import { silabar } from '@/content/silabas';
import { fonemaInicial } from '@/content/falaAlvo';

/** Id da "fase" do treino na trilha "falar" (rota `/jogar/falar/treino`). */
export const FASE_TREINO = 'treino';
export const MAX_REPETICOES = 5;

/** A "fase" do treino: não dá figurinha (a recompensa é a estrela de cada exercício). */
export function faseDoTreino(): Phase {
  return {
    id: FASE_TREINO,
    name: 'Treino de hoje',
    icon: 'emoji:⭐',
    skills: ['treino'],
    sticker: { id: 'treino', image: 'emoji:⭐', name: 'Treino' },
  };
}
/** Tamanho máximo de um treino (itens × repetições): sessão curta. */
export const MAX_PASSOS_TREINO = 15;

/** Palavra própria: a fono escreve; o adulto pode gravar a própria voz (só no aparelho). */
export type PalavraTreino = { id: string; palavra: string; emoji: string; temVoz?: boolean };

export type PlanoFala = {
  /** Ids de atividades do lugar "Vamos falar". */
  atividades: string[];
  palavras: PalavraTreino[];
  /** Vezes seguidas de cada exercício ("1 de 3"). */
  repeticoes: number;
  /** Dias da semana (0 = domingo … 6 = sábado). Vazio = todo dia. */
  dias: number[];
};

export const PLANO_VAZIO: PlanoFala = { atividades: [], palavras: [], repeticoes: 1, dias: [1, 2, 3, 4, 5] };

export const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

export function temTreino(p: PlanoFala | undefined): p is PlanoFala {
  return !!p && p.atividades.length + p.palavras.length > 0;
}

export function ehDiaDeTreino(p: PlanoFala, data = new Date()): boolean {
  return !p.dias.length || p.dias.includes(data.getDay());
}

/** Id seguro para uma palavra escrita pela fono ("Pé de moleque" → "pe-de-moleque"). */
export function slugPalavra(palavra: string): string {
  return (
    palavra
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30) || 'palavra'
  );
}

/** Arquivo da voz do adulto para uma palavra própria (guardado só no aparelho). */
export const arquivoVozAdulto = (childId: string, id: string) => `voz-adulto/${childId}/${id}`;

/** Atividade "Fale comigo" para uma palavra própria do treino. */
export function atividadeDaPalavra(p: PalavraTreino, childId: string): Activity {
  const palavra = p.palavra.trim();
  const fonema = fonemaInicial(palavra);
  return {
    id: `treino-${p.id}`,
    trail: 'falar',
    skill: 'palavras',
    type: 'say-word',
    prompt: { text: 'Agora fale comigo!', audio: 'fala/agora_fale.mp3', image: `emoji:${p.emoji}` },
    say: {
      word: palavra,
      syllables: palavra.split(/\s+/).flatMap(silabar),
      ...(p.temVoz ? { audio: arquivoVozAdulto(childId, p.id) } : {}),
    },
    ...(fonema ? { phonemes: [fonema] } : {}),
  } as Activity;
}

/**
 * Os passos do treino, na ordem da fono: cada exercício `repeticoes` vezes
 * seguidas, com "1 de 3". Atividades que não existem mais são ignoradas.
 * Corta em `MAX_PASSOS_TREINO` para a sessão continuar curta.
 */
export function montarTreino(
  plano: PlanoFala,
  falar: Activity[],
  childId: string,
): { activity: Activity; vez: number; vezes: number }[] {
  const porId = new Map(falar.map((a) => [a.id, a]));
  const itens = [
    ...plano.atividades.map((id) => porId.get(id)).filter((a): a is Activity => !!a),
    ...plano.palavras.filter((p) => p.palavra.trim()).map((p) => atividadeDaPalavra(p, childId)),
  ];
  const vezes = Math.max(1, Math.min(MAX_REPETICOES, Math.round(plano.repeticoes) || 1));
  const passos = itens.flatMap((activity) =>
    Array.from({ length: vezes }, (_, i) => ({ activity, vez: i + 1, vezes })),
  );
  return passos.slice(0, MAX_PASSOS_TREINO);
}

const diaLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Dias (AAAA-MM-DD, fuso do aparelho) em que o treino foi terminado. */
export function diasComTreino(
  sessoes: { phaseId: string; status: string; startedAt: string }[],
): Set<string> {
  return new Set(
    sessoes
      .filter((s) => s.phaseId === FASE_TREINO && s.status === 'concluida')
      .map((s) => diaLocal(new Date(s.startedAt))),
  );
}

export const hojeLocal = (d = new Date()) => diaLocal(d);

/** A semana do treino (domingo a sábado): o que foi planejado e o que foi feito. */
export function semanaDoTreino(
  plano: PlanoFala,
  feitos: Set<string>,
  hoje = new Date(),
): { dia: string; semana: string; planejado: boolean; feito: boolean; hoje: boolean }[] {
  const iso = diaLocal;
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - hoje.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    return {
      dia: iso(d),
      semana: DIAS_SEMANA[i]!,
      planejado: ehDiaDeTreino(plano, d),
      feito: feitos.has(iso(d)),
      hoje: iso(d) === iso(hoje),
    };
  });
}
