/**
 * Lugar "Cantar": melodias infantis de DOMÍNIO PÚBLICO (tradicionais, séculos
 * XVIII–XIX), tocadas pelo próprio app nota por nota, com letras escritas
 * aqui para o projeto (frases curtas, onomatopeias e gestos para treinar a
 * fala). Nada de gravações, personagens ou letras de terceiros.
 * A letra aparece sílaba por sílaba no ritmo (karaokê).
 * Sem imports (o script de áudio usa no Node).
 */

/** Frequência (Hz) de cada nota usada. */
export const NOTA: Record<string, number> = {
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
};

export type Silaba = { texto: string; nota: string; tempos: number };
export type Linha = { emoji: string; silabas: Silaba[] };
export type Cantiga = {
  id: string;
  nome: string;
  emoji: string;
  /** Melodia de origem (domínio público), para os créditos. */
  origem: string;
  bpm: number;
  linhas: Linha[];
};

/** "Bri:C5:1 lha:C5:1" → sílabas. Hífen no fim da sílaba = a palavra continua. */
function l(emoji: string, notas: string): Linha {
  return {
    emoji,
    silabas: notas
      .trim()
      .split(/\s+/)
      .map((t) => {
        const [texto = '', nota = 'C5', tempos = '1'] = t.split(':');
        return { texto: texto.replaceAll('_', ' '), nota, tempos: Number(tempos) };
      }),
  };
}

const estrela1 = l('⭐', 'Bri-:C5:1 lha,:C5:1 bri-:G5:1 lha,:G5:1 es-:A5:.5 tre-:A5:.5 li-:A5:1 nha:G5:2');
const estrela2 = l('⭐', 'Que-:F5:1 ro:F5:1 ver:E5:1 vo-:E5:1 cê:D5:1 bri-:D5:1 lhar!:C5:2');

const sitio1 = l('🏡', 'Lá:G4:1 no:G4:1 sí-:G4:1 tio:D4:1 do:E4:1 vo-:E4:1 vô:D4:2');
const iaia = l('🎶', 'i-:B4:1 a,:B4:1 i-:A4:1 a,:A4:1 ô!:G4:3');
function bicho(emoji: string, tinha: string, som: string): Linha[] {
  const sons = som.split(' ');
  const um = sons.length === 1;
  // "mu a-qui, mu a-li" (som de uma sílaba) ou "mi-au, mi-au, mi-au" (duas sílabas).
  const aquiAli = um
    ? `${som}:G4:.5 a-:G4:.5 qui,:G4:1 ${som}:G4:.5 a-:G4:.5 li!:G4:1`
    : `${sons[0]}-:G4:.5 ${sons[1]},:G4:.5 `.repeat(3).replace(/:\.5 $/, ':1');
  const repete = um
    ? `${som}:G4:.5 ${som}:G4:.5 ${som}:G4:.5 ${som}:G4:.5 ${som}:G4:1 ${som}!:G4:1`
    : `${sons[0]}-:G4:.5 ${sons[1]},:G4:.5 `.repeat(3).replace(/,:G4:\.5 $/, '!:G4:1');
  const faz = um ? `Faz:D4:.5 ${som}:D4:.5 ${som}:G4:1` : `Faz:D4:.5 ${sons[0]}-:D4:.5 ${sons[1]}:G4:1`;
  return [
    l(emoji, tinha),
    l(emoji, 'i-:B4:1 a,:B4:1 i-:A4:1 a,:A4:1 ô!:G4:3'),
    l(emoji, `${faz} pra:G4:1 cá,:G4:2`),
    l(emoji, `${faz} pra:G4:1 lá,:G4:2`),
    l(emoji, aquiAli),
    l(emoji, repete),
    sitio1,
    iaia,
  ];
}

const bomDia = l('☀️', 'Bom:C5:1 di-:D5:1 a,:E5:1 sol!:C5:1');
const vem = l('🤗', 'Vem:E5:1 brin-:F5:1 car!:G5:2');
const palma = l('👏', 'Pal-:G5:.5 ma,:A5:.5 pal-:G5:.5 ma,:F5:.5 pé,:E5:1 pé!:C5:1');
const conta = l('🔢', 'Um,:C5:1 dois,:G4:1 três!:C5:2');

const rema1 = l('🚣', 'Re-:C5:1 ma,:C5:.5 re-:C5:1 ma,:C5:.5 bar-:D5:.5 co:E5:1.5');
const rema2 = l('🌊', 'de-:E5:1 va-:D5:.5 gar:E5:1 no:F5:.5 ri-:G5:1.5 o:G5:1.5');
const rema3 = l(
  '😄',
  'a-:C6:.5 le-:C6:.5 gre,:C6:.5 a-:G5:.5 le-:G5:.5 gre,:G5:.5 a-:E5:.5 le-:E5:.5 gre,:E5:.5 a-:C5:.5 le-:C5:.5 gre,:C5:.5',
);
const rema4 = l('🚣', 'va-:G5:1 mos:F5:.5 pas-:E5:1 se-:D5:.5 ar!:C5:3');

const trem1 = l('🚂', 'Tchu-:G5:1.5 tchu,:A5:.5 o:G5:1 trem:F5:1 vai:E5:1 pas-:F5:1 sar:G5:2');

export const CANTIGAS: Cantiga[] = [
  {
    id: 'estrelinha',
    nome: 'Brilha, estrelinha',
    emoji: '⭐',
    origem: 'Melodia francesa tradicional "Ah! vous dirai-je, maman" (século XVIII)',
    bpm: 96,
    linhas: [
      estrela1,
      estrela2,
      l('🌙', 'Lá:G5:1 no:G5:1 al-:F5:1 to,:F5:1 lá:E5:1 no:E5:1 céu,:D5:2'),
      l('✨', 'pis-:G5:1 ca,:G5:1 pis-:F5:1 ca:F5:1 pra:E5:1 me:E5:1 ver.:D5:2'),
      estrela1,
      estrela2,
    ],
  },
  {
    id: 'sitio',
    nome: 'Lá no sítio do vovô',
    emoji: '🐮',
    origem: 'Melodia tradicional "Old MacDonald" (domínio público)',
    bpm: 120,
    linhas: [
      sitio1,
      iaia,
      ...bicho('🐮', 'Ti-:D4:1 nha:G4:1 u-:G4:1 ma:G4:1 va-:D4:1 qui-:E4:1 nha:E4:1 lá,:D4:2', 'mu'),
      ...bicho('🦆', 'Ti-:D4:1 nha:G4:1 tam-:G4:1 bém:G4:1 um:D4:1 pa-:E4:1 to:E4:1 lá,:D4:2', 'quá'),
      ...bicho('🐱', 'Ti-:D4:1 nha:G4:1 tam-:G4:1 bém:G4:1 um:D4:1 ga-:E4:1 to:E4:1 lá,:D4:2', 'mi au'),
    ],
  },
  {
    id: 'bom-dia',
    nome: 'Bom dia, sol!',
    emoji: '☀️',
    origem: 'Melodia francesa tradicional "Frère Jacques" (século XVIII)',
    bpm: 104,
    linhas: [bomDia, bomDia, vem, vem, palma, palma, conta, conta],
  },
  {
    id: 'rema',
    nome: 'Rema, rema',
    emoji: '🚣',
    origem: 'Melodia tradicional "Row, Row, Row Your Boat" (século XIX)',
    bpm: 100,
    linhas: [rema1, rema2, rema3, rema4, rema1, rema2, rema3, rema4],
  },
  {
    id: 'ovelhinha',
    nome: 'A ovelhinha',
    emoji: '🐑',
    origem: 'Melodia tradicional "Mary Had a Little Lamb" (século XIX)',
    bpm: 108,
    linhas: [
      l('🐑', 'O-:E5:1 ve-:D5:1 lhi-:C5:1 nha:D5:1 faz:E5:1 mé,:E5:1 mé,:E5:2'),
      l('🐑', 'mé,:D5:1 mé,:D5:1 mé!:D5:2'),
      l('🐑', 'mé,:E5:1 mé,:G5:1 mé!:G5:2'),
      l('🐑', 'A:E5:1 o-:D5:1 ve-:C5:1 lhi-:D5:1 nha:E5:1 faz:E5:1 mé,:E5:1 mé,:E5:1'),
      l('☁️', 'é:D5:1 bran-:D5:1 qui-:E5:1 nha,:D5:1 sim!:C5:4'),
    ],
  },
  {
    id: 'trem',
    nome: 'Lá vem o trem',
    emoji: '🚂',
    origem: 'Melodia tradicional "London Bridge" (século XVIII)',
    bpm: 112,
    linhas: [
      trem1,
      l('🚂', 'Piu,:D5:1 piu,:E5:1 piu!:F5:2'),
      l('🚂', 'Vai:E5:1 pas-:F5:1 sar!:G5:2'),
      trem1,
      l('🏁', 'Che-:D5:2 ga-:G5:2 mos:E5:1 já!:C5:3'),
    ],
  },
];

export type Evento = {
  /** Começo e duração em segundos. */
  inicio: number;
  dur: number;
  freq: number;
  linha: number;
  silaba: number;
};

/** A música em notas no tempo (velocidade 0,75 = mais devagar). */
export function eventosDa(c: Cantiga, velocidade = 1): Evento[] {
  const seg = 60 / (c.bpm * velocidade);
  const out: Evento[] = [];
  let t = 0;
  c.linhas.forEach((linha, li) =>
    linha.silabas.forEach((s, si) => {
      out.push({ inicio: t, dur: s.tempos * seg, freq: NOTA[s.nota] ?? 523.25, linha: li, silaba: si });
      t += s.tempos * seg;
    }),
  );
  return out;
}

/** Índice do evento que toca no tempo `t` (−1 antes de começar; o último depois do fim). */
export function eventoNoTempo(eventos: Evento[], t: number): number {
  if (!eventos.length || t < 0) return -1;
  let lo = 0;
  let hi = eventos.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (eventos[mid]!.inicio <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export const duracao = (eventos: Evento[]) => {
  const u = eventos.at(-1);
  return u ? u.inicio + u.dur : 0;
};
