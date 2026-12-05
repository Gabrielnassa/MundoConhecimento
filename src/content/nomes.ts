/**
 * Trilha "Nomes das coisas": as atividades e as fases são montadas a partir
 * do banco de palavras (`vocabulario.json`) quando o app carrega. Palavra ou
 * tema novo = editar o banco; nada mais.
 *
 * Para cada palavra, a sequência do programa See and Learn (DSE): parear igual,
 * apontar quando ouve o nome, falar o nome e, depois, achar a palavra escrita.
 * Para cada tema: "para que serve", categoria, separar em dois grupos e jogo
 * da memória. A pedagogia está em docs/pesquisa-atividades.md.
 *
 * Sem alias `@/` e com extensão `.ts` nos imports: scripts do Node
 * (falas.mjs) e o E2E importam este arquivo direto.
 */
import { slug } from '../audio/recordings.ts';

export type Palavra = {
  id: string;
  nome: string;
  /** Artigo: o, a, os, as (vazio nos verbos). */
  art?: string;
  img: string;
  /** Sílabas separadas por hífen: "ca-chor-ro". */
  silabas: string;
};

export type Tema = {
  id: string;
  fase: string;
  icone: string;
  figurinha: { id: string; image: string; name: string };
  /** Tema de ações ("correndo", "comendo"): enunciados próprios, sem artigo. */
  verbos?: boolean;
  grupo?: { rotulo: string; pergunta: string; distratores: string[] };
  separar?: { com: string; pergunta: string; itens: string[][] };
  palavras: Palavra[];
  perguntas?: { texto: string; resposta: string; opcoes: string[]; comemora: string }[];
};

export type Vocabulario = { temas: Tema[] };

/** Objeto cru (validado depois pelo esquema Zod em `index.ts`). */
type Raw = Record<string, unknown>;

export function gerarNomes(banco: Vocabulario): { atividades: Raw[]; fases: Raw[] } {
  const temas = banco.temas;
  const todas = new Map(temas.flatMap((t) => t.palavras.map((w) => [w.id, w] as const)));
  const palavra = (id: string): Palavra => {
    const w = todas.get(id);
    if (!w) throw new Error(`Palavra desconhecida no banco: ${id}`);
    return w;
  };
  const tema = (id: string): Tema => {
    const t = temas.find((x) => x.id === id);
    if (!t) throw new Error(`Tema desconhecido no banco: ${id}`);
    return t;
  };
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const EM: Record<string, string> = { o: 'no', a: 'na', os: 'nos', as: 'nas' };
  const fig = (w: Palavra) => ({ id: w.id, image: w.img });
  const comemora = (w: Palavra) => ({
    celebrate: `${cap(w.nome)}!`,
    celebrateAudio: `palavras/${slug(w.nome)}.mp3`,
  });

  const atividades: Raw[] = [];
  for (const t of temas) {
    const base = { trail: 'nomes', skill: `nomes-${t.id}` };
    const W = t.palavras;
    // Distratores do mesmo tema, sempre os mesmos para a mesma palavra.
    const distr = (i: number) =>
      [3, 5, 7, 2, 4]
        .map((d) => W[(i + d) % W.length]!)
        .filter((x, k, arr) => x !== W[i] && arr.indexOf(x) === k)
        .slice(0, 3);

    W.forEach((w, i) => {
      const opcoes = [w, ...distr(i)];
      const pre = `no-${t.id}-${w.id}`;
      atividades.push({
        id: `${pre}-igual`,
        ...base,
        word: w.id,
        type: 'match',
        prompt: { text: t.verbos ? 'Ache a figura igual.' : `Ache ${w.art} ${w.nome} igual.`, image: w.img },
        options: opcoes.map(fig),
        answer: w.id,
        ...comemora(w),
      });
      atividades.push({
        id: `${pre}-cade`,
        ...base,
        word: w.id,
        type: 'choose-image',
        prompt: {
          text: t.verbos
            ? `Quem está ${w.nome}?`
            : i % 2 === 0
              ? `Cadê ${w.art} ${w.nome}?`
              : `Toque ${EM[w.art ?? 'o']} ${w.nome}.`,
        },
        options: opcoes.map(fig),
        answer: w.id,
        ...comemora(w),
      });
      atividades.push({
        id: `${pre}-fale`,
        ...base,
        word: w.id,
        type: 'say-word',
        prompt: { text: `Fale comigo: ${w.nome}!`, image: w.img },
        say: { word: w.nome, syllables: w.silabas.split('-'), audio: `palavras/${slug(w.nome)}.mp3` },
      });
      atividades.push({
        id: `${pre}-palavra`,
        ...base,
        word: w.id,
        type: 'word-read',
        minSupportLevel: 2,
        prompt: { text: `Ache a palavra ${w.nome}.`, image: w.img },
        options: opcoes.map((x) => ({ id: x.id, text: x.nome })),
        answer: w.id,
        ...comemora(w),
      });
    });

    (t.perguntas ?? []).forEach((p, k) => {
      atividades.push({
        id: `no-${t.id}-pergunta-${k + 1}`,
        ...base,
        type: 'choose-image',
        prompt: { text: p.texto },
        options: [p.resposta, ...p.opcoes].map((id) => fig(palavra(id))),
        answer: p.resposta,
        celebrate: p.comemora,
      });
    });

    if (t.grupo) {
      const outros = t.grupo.distratores.map(tema);
      [0, 4].forEach((idx, k) => {
        const alvo = W[idx]!;
        const dist = [0, 1, 2].map((j) => {
          const o = outros[j % outros.length]!;
          return o.palavras[(idx + 2 * j + k) % o.palavras.length]!;
        });
        atividades.push({
          id: `no-${t.id}-grupo-${k + 1}`,
          ...base,
          type: 'choose-image',
          minSupportLevel: 2,
          prompt: { text: t.grupo!.pergunta },
          options: [alvo, ...dist].map(fig),
          answer: alvo.id,
          ...comemora(alvo),
        });
      });
    }

    if (t.separar) {
      const outro = tema(t.separar.com);
      const grupo = (x: Tema) => ({ id: x.id, label: x.grupo?.rotulo ?? x.fase, image: x.icone });
      const [meus = [], deles = []] = t.separar.itens.map((l) => l.map(palavra));
      const item = (w: Palavra, g: string) => ({ id: w.id, image: w.img, text: w.nome, group: g });
      atividades.push({
        id: `no-${t.id}-separar`,
        ...base,
        type: 'sort',
        minSupportLevel: 2,
        prompt: { text: t.separar.pergunta },
        // Intercalado: nos níveis com 2 itens, aparece um de cada grupo.
        sort: {
          groups: [grupo(t), grupo(outro)],
          items: meus.flatMap((w, k) =>
            deles[k] ? [item(w, t.id), item(deles[k], outro.id)] : [item(w, t.id)],
          ),
        },
      });
    }

    atividades.push({
      id: `no-${t.id}-memoria`,
      ...base,
      type: 'memory',
      prompt: { text: 'Ache os pares!' },
      memory: {
        cards: [1, 3, 5, 7]
          .map((i) => W[i % W.length]!)
          .map((w) => ({ id: w.id, image: w.img, text: w.nome })),
      },
    });
  }

  const fases = temas.map((t) => ({
    id: t.id,
    name: t.fase,
    icon: t.icone,
    skills: [`nomes-${t.id}`],
    sticker: t.figurinha,
  }));
  return { atividades, fases };
}
