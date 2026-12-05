/**
 * "Para fazer junto em casa": dicas curtas para a família, na aba Relatório.
 * Base (ver docs/pesquisa-atividades.md): treino de fala com divisão em
 * sílabas e imitação (JSLHR 2021; RCEFAC), apoio visual e gestos (Down
 * Syndrome Education International; Boston Children's, programa de
 * comunicação precoce), esperar a vez e expandir o que a criança diz.
 * `{nome}` vira o apelido; `{palavra}` e `{silabas}`, uma palavra que a
 * criança tentou falar no app. Sem imports.
 */
export type DicaCasa = { id: string; emoji: string; titulo: string; texto: string; comPalavra?: boolean };

export const DICAS_CASA: DicaCasa[] = [
  {
    id: 'palmas',
    emoji: '👏',
    titulo: 'Palmas nas sílabas',
    texto:
      'Fale "{palavra}" devagar e bata uma palma em cada pedaço: {silabas}. Depois {nome} tenta com você.',
    comPalavra: true,
  },
  {
    id: 'esperar',
    emoji: '⏳',
    titulo: 'Esperar a vez',
    texto:
      'Depois de falar ou perguntar, conte até 5 em silêncio. {nome} precisa de um pouco mais de tempo para responder.',
  },
  {
    id: 'acrescentar',
    emoji: '➕',
    titulo: 'Repetir e acrescentar',
    texto: 'Quando {nome} disser uma palavra, repita e acrescente outra. "Água!" vira "Quer água!".',
  },
  {
    id: 'gesto',
    emoji: '👋',
    titulo: 'Gesto junto da palavra',
    texto: 'Use um gesto ou sinal junto com a palavra. O gesto ajuda a fala a vir; não atrapalha.',
  },
  {
    id: 'livro',
    emoji: '📖',
    titulo: 'Livro de figuras',
    texto: 'Olhem um livro de figuras. Aponte, diga o nome e deixe {nome} escolher a página.',
  },
  {
    id: 'espelho',
    emoji: '🪞',
    titulo: 'Sons no espelho',
    texto: 'Na frente do espelho, brinquem de imitar sons compridos: "aaa", "uuu", "mmm", "sss".',
  },
  {
    id: 'musica',
    emoji: '🎵',
    titulo: 'Música com pausa',
    texto: 'Cante uma música conhecida e pare antes da última palavra. Espere {nome} completar.',
  },
  {
    id: 'escolha',
    emoji: '🍎',
    titulo: 'Escolher no lanche',
    texto: 'Mostre duas opções na mão e diga o nome de cada uma. Espere {nome} apontar ou falar.',
  },
  {
    id: 'rosto',
    emoji: '🙂',
    titulo: 'De frente, devagar',
    texto: 'Fale de frente, na altura dos olhos, com frases curtas. Assim {nome} vê a boca e entende melhor.',
  },
  {
    id: 'tentativa',
    emoji: '🎉',
    titulo: 'Comemorar a tentativa',
    texto: 'Elogie cada tentativa de falar, mesmo que a palavra não saia perfeita.',
  },
];

/**
 * Três dicas da semana: a das palmas (se houver palavra) e outras duas que
 * mudam a cada semana, para a família não ver sempre as mesmas.
 */
export function dicasDaSemana(semana: number, temPalavra: boolean, n = 3): DicaCasa[] {
  const gerais = DICAS_CASA.filter((d) => !d.comPalavra);
  const inicio = ((semana % gerais.length) + gerais.length) % gerais.length;
  const rodada = [...gerais.slice(inicio), ...gerais.slice(0, inicio)];
  const palmas = DICAS_CASA.filter((d) => d.comPalavra);
  return [...(temPalavra ? palmas : []), ...rodada].slice(0, n);
}

export function preencherDica(texto: string, vars: { nome: string; palavra?: string; silabas?: string }) {
  return texto
    .replaceAll('{nome}', vars.nome)
    .replaceAll('{palavra}', vars.palavra ?? '')
    .replaceAll('{silabas}', vars.silabas ?? '');
}
