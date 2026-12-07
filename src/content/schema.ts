/**
 * Esquema do conteúdo (atividades e trilhas), validado com Zod.
 * Novas atividades entram editando os JSON em `src/content/` — sem mexer em código.
 * Regras de linguagem também são checadas aqui (ex.: nada de "errado").
 */
import { z } from 'zod';
import { SOM_IDS } from './sons';

export const TRAIL_IDS = [
  'falar',
  'nomes',
  'primeiros-passos',
  'letras',
  'numeros',
  'dia-a-dia',
  'brincar',
] as const;
export const TrailId = z.enum(TRAIL_IDS);
export type TrailId = z.infer<typeof TrailId>;

export const ACTIVITY_TYPES = [
  'choose-image',
  'match',
  'word-read',
  'count-tap',
  'trace',
  'drag-drop',
  'sequence',
  'emotion',
  'free-tap',
  'say-word',
  'sort',
  'memory',
  'body-tap',
  'puzzle',
  'hide',
  'clip',
  'scene',
  'dance',
  'dress',
  'mouth',
  'blow',
  'sound',
  'syllables',
  'phrase',
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const SupportLevel = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
export type SupportLevel = z.infer<typeof SupportLevel>;

/** Palavras proibidas na área da criança (critério de aceite). */
const PROIBIDAS = /\b(errad[oa]s?|incorret[oa]s?|perdeu|game over|fracass)/i;

const Texto = z
  .string()
  .min(1)
  .max(80)
  .refine((t) => !PROIBIDAS.test(t), { message: 'Texto da criança não pode conter "errado", "perdeu" etc.' });

const Picture = z
  .string()
  .regex(/^(emoji|shape|color|face|text|dots|money|mascot|img|many|price|pin|icon):.+/, 'Imagem inválida');

const Prompt = z.object({
  text: Texto,
  audio: z.string().optional(),
  image: Picture.optional(),
});

const Option = z
  .object({
    id: z.string().min(1),
    image: Picture.optional(),
    text: z.string().max(30).optional(),
    audio: z.string().optional(),
    /** Como falar a opção quando diferente do texto (ex.: "R$ 2" → "dois reais"). */
    speak: z.string().optional(),
  })
  .refine((o) => o.image || o.text, { message: 'Opção precisa de imagem ou texto' });
export type ActivityOption = z.infer<typeof Option>;

const Hint = z.object({
  audio: z.string().optional(),
  text: Texto.optional(),
  highlight: z.boolean().optional(),
});

const base = {
  id: z.string().regex(/^[a-z0-9-]+$/, 'id só com letras minúsculas, números e hífen'),
  trail: TrailId,
  skill: z.string().min(1),
  prompt: Prompt,
  hint: Hint.optional(),
  minSupportLevel: SupportLevel.optional(),
  /** Frase extra dita depois do acerto (ex.: "A de abelha!"). */
  celebrate: Texto.optional(),
  /** Arquivo da fala de `celebrate`, quando é compartilhado (ex.: o nome da palavra). */
  celebrateAudio: z.string().optional(),
  /** Palavra do vocabulário que a atividade ensina (trilha "Nomes das coisas"). */
  word: z.string().optional(),
  /** Sons da fala treinados (ver `sons.ts`); a fono escolhe quais ficam em foco. */
  phonemes: z.array(z.string()).optional(),
};

const withOptions = {
  ...base,
  options: z.array(Option).min(2).max(4),
  answer: z.string(),
};

const ChooseImage = z.object({ type: z.literal('choose-image'), ...withOptions });
const Match = z.object({
  type: z.literal('match'),
  ...withOptions,
  prompt: Prompt.extend({ image: Picture }),
});
const WordRead = z.object({
  type: z.literal('word-read'),
  ...withOptions,
  prompt: Prompt.extend({ image: Picture }),
});
const Emotion = z.object({ type: z.literal('emotion'), ...withOptions });

const CountTap = z.object({
  type: z.literal('count-tap'),
  ...withOptions,
  count: z.object({
    image: Picture,
    /** Quantidade total de objetos mostrados. */
    quantity: z.number().int().min(1).max(20),
    /** Somar: tamanho dos grupos (ex.: [2, 1] → "2 e mais 1"). */
    groups: z.array(z.number().int().min(1)).optional(),
    /** Subtrair: quantos objetos "vão embora" (ficam apagados, não contam). */
    removed: z.number().int().min(0).optional(),
  }),
});

const Trace = z.object({
  type: z.literal('trace'),
  ...base,
  answer: z.string(),
  trace: z.object({
    /** Letra A–Z ou número 0–10. */
    glyph: z.string().regex(/^([A-Z]|[0-9]|10)$/),
    word: z.string().optional(),
    image: Picture.optional(),
  }),
});

const DragDrop = z.object({
  type: z.literal('drag-drop'),
  ...base,
  options: z.array(Option).min(2).max(5),
  answer: z.union([z.string(), z.array(z.string()).min(1)]),
  target: z.object({ image: Picture, text: z.string().optional() }),
});

const Sequence = z.object({
  type: z.literal('sequence'),
  ...base,
  options: z.array(Option).min(2).max(4),
  answer: z.array(z.string()).min(2).max(4),
});

const FreeTap = z.object({
  type: z.literal('free-tap'),
  ...base,
  answer: z.string().optional(),
  freeTap: z.object({
    images: z.array(Picture).min(1),
    /** Quantos toques até a comemoração. */
    taps: z.number().int().min(3).max(20).default(8),
  }),
});

/** Falar o nome: a criança ouve, vê a palavra em sílabas e tenta falar. Não é avaliada. */
const SayWord = z.object({
  type: z.literal('say-word'),
  ...base,
  prompt: Prompt.extend({ image: Picture }),
  answer: z.string().optional(),
  say: z.object({
    word: z.string().min(1).max(30),
    syllables: z.array(z.string().min(1)).min(1).optional(),
    audio: z.string().optional(),
  }),
});

const SortItem = z.object({
  id: z.string().min(1),
  image: Picture,
  text: z.string().max(30),
  group: z.string(),
});
/** Separar em dois grupos (classificação): um objeto por vez vai para a cesta certa. */
const Sort = z.object({
  type: z.literal('sort'),
  ...base,
  answer: z.string().optional(),
  sort: z.object({
    groups: z
      .array(z.object({ id: z.string().min(1), label: z.string().min(1).max(24), image: Picture }))
      .length(2),
    items: z.array(SortItem).min(2).max(6),
  }),
});

/** Jogo da memória: achar os pares (as cartas começam viradas para cima). Não é avaliado. */
const Memory = z.object({
  type: z.literal('memory'),
  ...base,
  answer: z.string().optional(),
  memory: z.object({
    cards: z
      .array(z.object({ id: z.string().min(1), image: Picture, text: z.string().max(30) }))
      .min(2)
      .max(6),
  }),
});

export const BODY_PARTS = {
  rosto: ['olhos', 'nariz', 'boca', 'orelha', 'cabelo'],
  corpo: ['cabeca', 'barriga', 'mao', 'pe', 'braco', 'perna'],
} as const;
export type BodyView = keyof typeof BODY_PARTS;

/** Esquema corporal: tocar a parte do corpo na figura da criança. */
const BodyTap = z.object({
  type: z.literal('body-tap'),
  ...base,
  answer: z.string(),
  body: z.object({ view: z.enum(['rosto', 'corpo']) }),
});

/** Quebra-cabeça: a figura cortada em 2, 3 ou 4 peças (pelo nível); uma peça por vez vai para o lugar. */
const Puzzle = z.object({
  type: z.literal('puzzle'),
  ...base,
  answer: z.string().optional(),
  puzzle: z.object({ image: Picture, name: z.string().min(1).max(30) }),
});

/** Esconde-esconde (permanência do objeto): o objeto se esconde embaixo de um copo; onde ele está? */
const Hide = z.object({
  type: z.literal('hide'),
  ...base,
  answer: z.string().optional(),
  hide: z.object({
    image: Picture,
    name: z.string().min(1).max(30),
    cover: z.enum(['copo', 'caixa', 'balde']).default('copo'),
  }),
});

const CorConteudo = z.enum([
  'vermelho',
  'azul',
  'amarelo',
  'verde',
  'laranja',
  'roxo',
  'rosa',
  'marrom',
  'preto',
  'branco',
  'cinza',
]);

/** Pregadores: prender cada pregador no cartão que combina (cor, número ↔ quantidade, letra ↔ figura). */
const Clip = z.object({
  type: z.literal('clip'),
  ...base,
  answer: z.string().optional(),
  clip: z.object({
    pairs: z
      .array(
        z.object({
          id: z.string().min(1),
          /** O que aparece no cartão (ex.: `color:azul`, `dots:3`, `emoji:🐝`). */
          card: Picture,
          /** Cor do pregador. */
          color: CorConteudo,
          /** Letra ou número escrito no pregador (opcional). */
          label: z.string().max(3).optional(),
          /** Como a voz fala o pregador ("azul", "três", "A"). */
          name: z.string().min(1).max(30),
        }),
      )
      .min(2)
      .max(4),
  }),
});

export const SCENE_PLACES = ['chao', 'agua', 'ceu'] as const;
export const SCENE_BACKGROUNDS = ['campo', 'casa', 'mar', 'parque', 'cozinha', 'quarto'] as const;

/** Livrinho: uma página com uma cena; a voz lê a frase e pergunta "Cadê…?". */
const Scene = z.object({
  type: z.literal('scene'),
  ...withOptions,
  scene: z.object({
    background: z.enum(SCENE_BACKGROUNDS),
    /** Frase da página, lida antes da pergunta (frase curta). */
    story: Texto,
    /** Onde a figura fica na cena (padrão: no chão). Ex.: o peixe na água. */
    places: z.record(z.string(), z.enum(SCENE_PLACES)).optional(),
  }),
});

export const DANCE_MOVES = ['palmas', 'bracos', 'pular', 'girar', 'pe', 'cabeca', 'barriga'] as const;
export type DanceMove = (typeof DANCE_MOVES)[number];

/** Música e dança: a criança imita os movimentos com batida. Não é avaliada. */
const Dance = z.object({
  type: z.literal('dance'),
  ...base,
  answer: z.string().optional(),
  dance: z.object({ moves: z.array(z.enum(DANCE_MOVES)).min(2).max(4) }),
});

export const DRESS_PIECES = [
  'camiseta',
  'bermuda',
  'calca',
  'vestido',
  'meia',
  'sapato',
  'casaco',
  'bone',
] as const;
export type DressPiece = (typeof DRESS_PIECES)[number];

/** Vista-se (vida diária): vestir a criança da figura; o sapato vem depois da meia etc. */
const Dress = z.object({
  type: z.literal('dress'),
  ...base,
  answer: z.string().optional(),
  dress: z.object({ pieces: z.array(z.enum(DRESS_PIECES)).min(2).max(5) }),
});

// ---------- Fala (inspirada no SofiaFala/USP) ----------

export const MOUTH_MOVES = [
  'beijo',
  'sorriso',
  'lingua-fora',
  'lingua-cima',
  'lingua-lados',
  'bochecha',
  'estalo',
  'boca-aberta',
  /** Bico e sorriso alternados (como no SofiaFala). */
  'bico-sorriso',
] as const;
export type MouthMove = (typeof MOUTH_MOVES)[number];

/** Boca esperta (praxias): imitar o movimento da boca do Biju. Não é avaliada. */
const Mouth = z.object({
  type: z.literal('mouth'),
  ...base,
  answer: z.string().optional(),
  mouth: z.object({ moves: z.array(z.enum(MOUTH_MOVES)).min(1).max(3) }),
});

export const BLOW_TOYS = ['vela', 'barco', 'bolhas', 'catavento', 'pena'] as const;
export type BlowToy = (typeof BLOW_TOYS)[number];

/** Soprar: o sopro (percebido pelo microfone, no aparelho) apaga a vela, leva o barco… */
const Blow = z.object({
  type: z.literal('blow'),
  ...base,
  answer: z.string().optional(),
  blow: z.object({ toy: z.enum(BLOW_TOYS) }),
});

export const SOUND_TOYS = ['balao', 'carro', 'foguete'] as const;
export type SoundToy = (typeof SOUND_TOYS)[number];

/** Som comprido ("aaa", "mmm", "zzz"): o balão enche enquanto o som dura. */
const Sound = z.object({
  type: z.literal('sound'),
  ...base,
  prompt: Prompt.extend({ image: Picture }),
  answer: z.string().optional(),
  sound: z.object({
    /** Como o som aparece escrito (ex.: "aaa", "zzz"). */
    text: z.string().min(1).max(8),
    toy: z.enum(SOUND_TOYS).default('balao'),
    /** voz (vogal, mmm, zzz), sopro (sss, fff) ou som (qualquer um). */
    accept: z.enum(['voz', 'sopro', 'som']).default('som'),
  }),
});

/** Sílabas: repetir "pa, pa, pa"; o sapo pula uma pedra a cada "pa". */
const Syllables = z.object({
  type: z.literal('syllables'),
  ...base,
  answer: z.string().optional(),
  syllables: z.object({
    syllable: z.string().min(1).max(6),
    image: Picture.optional(),
  }),
});

/** Frase de 2 a 4 palavras com figuras: a criança repete a frase. */
const Phrase = z.object({
  type: z.literal('phrase'),
  ...base,
  answer: z.string().optional(),
  phrase: z.object({
    words: z
      .array(z.object({ text: z.string().min(1).max(14), image: Picture.optional() }))
      .min(2)
      .max(4),
  }),
});

export const Activity = z
  .discriminatedUnion('type', [
    ChooseImage,
    Match,
    WordRead,
    Emotion,
    CountTap,
    Trace,
    DragDrop,
    Sequence,
    FreeTap,
    SayWord,
    Sort,
    Memory,
    BodyTap,
    Puzzle,
    Hide,
    Clip,
    Scene,
    Dance,
    Dress,
    Mouth,
    Blow,
    Sound,
    Syllables,
    Phrase,
  ])
  .superRefine((a, ctx) => {
    for (const f of a.phonemes ?? [])
      if (!SOM_IDS.includes(f))
        ctx.addIssue({ code: 'custom', message: `${a.id}: som "${f}" não está em sons.ts` });
    if (a.type === 'mouth' && new Set(a.mouth.moves).size !== a.mouth.moves.length)
      ctx.addIssue({ code: 'custom', message: `${a.id}: movimento de boca repetido` });
    if ('options' in a && a.options) {
      const ids = new Set(a.options.map((o) => o.id));
      if (ids.size !== a.options.length)
        ctx.addIssue({ code: 'custom', message: `${a.id}: ids de opção repetidos` });
      const answers = Array.isArray(a.answer) ? a.answer : a.answer !== undefined ? [a.answer] : [];
      for (const ans of answers) {
        if (!ids.has(ans))
          ctx.addIssue({ code: 'custom', message: `${a.id}: resposta "${ans}" não está nas opções` });
      }
      if (a.type === 'sequence' && a.answer.length !== a.options.length) {
        ctx.addIssue({ code: 'custom', message: `${a.id}: sequência deve ordenar todas as cenas` });
      }
    }
    if (a.type === 'sort') {
      const grupos = new Set(a.sort.groups.map((g) => g.id));
      for (const it of a.sort.items)
        if (!grupos.has(it.group))
          ctx.addIssue({ code: 'custom', message: `${a.id}: item "${it.id}" num grupo que não existe` });
    }
    if (a.type === 'memory' && new Set(a.memory.cards.map((c) => c.id)).size !== a.memory.cards.length) {
      ctx.addIssue({ code: 'custom', message: `${a.id}: cartas repetidas no jogo da memória` });
    }
    if (a.type === 'body-tap' && !(BODY_PARTS[a.body.view] as readonly string[]).includes(a.answer)) {
      ctx.addIssue({
        code: 'custom',
        message: `${a.id}: "${a.answer}" não é parte da figura ${a.body.view}`,
      });
    }
    if (a.type === 'clip') {
      if (new Set(a.clip.pairs.map((c) => c.id)).size !== a.clip.pairs.length)
        ctx.addIssue({ code: 'custom', message: `${a.id}: pregadores repetidos` });
      const cores = new Set(a.clip.pairs.filter((c) => c.card.startsWith('color:')).map((c) => c.color));
      if (cores.has('vermelho') && cores.has('verde'))
        ctx.addIssue({
          code: 'custom',
          message: `${a.id}: vermelho e verde juntos confundem quem é daltônico`,
        });
    }
    if (a.type === 'scene') {
      for (const id of Object.keys(a.scene.places ?? {}))
        if (!a.options.some((o) => o.id === id))
          ctx.addIssue({ code: 'custom', message: `${a.id}: lugar para "${id}", que não está nas opções` });
    }
    if (a.type === 'dance' && new Set(a.dance.moves).size !== a.dance.moves.length) {
      ctx.addIssue({ code: 'custom', message: `${a.id}: movimento repetido na dança` });
    }
    if (a.type === 'dress') {
      const ps = a.dress.pieces;
      if (new Set(ps).size !== ps.length)
        ctx.addIssue({ code: 'custom', message: `${a.id}: peça de roupa repetida` });
      const embaixo = ps.filter((x) => x === 'bermuda' || x === 'calca' || x === 'vestido');
      if (embaixo.length > 1)
        ctx.addIssue({
          code: 'custom',
          message: `${a.id}: só uma peça de baixo (bermuda, calça ou vestido)`,
        });
      if (ps.includes('vestido') && ps.includes('camiseta'))
        ctx.addIssue({ code: 'custom', message: `${a.id}: vestido não vai com camiseta` });
    }
    if (a.type === 'count-tap') {
      const restantes = a.count.quantity - (a.count.removed ?? 0);
      const certa = a.options.find((o) => o.id === a.answer);
      if (certa && certa.text && Number(certa.text) !== restantes) {
        ctx.addIssue({
          code: 'custom',
          message: `${a.id}: resposta ${certa.text} ≠ quantidade ${restantes}`,
        });
      }
      if (a.count.groups && a.count.groups.reduce((s, g) => s + g, 0) !== a.count.quantity) {
        ctx.addIssue({ code: 'custom', message: `${a.id}: soma dos grupos ≠ quantidade` });
      }
    }
  });

export type Activity = z.infer<typeof Activity>;
export type ActivityOf<T extends ActivityType> = Extract<Activity, { type: T }>;

export const ActivityFile = z.array(Activity);

// ---------- Trilhas e fases ----------

export const Sticker = z.object({ id: z.string(), image: Picture, name: z.string() });
export type Sticker = z.infer<typeof Sticker>;

export const Phase = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: Texto,
  icon: Picture,
  skills: z.array(z.string()).min(1),
  sticker: Sticker,
});
export type Phase = z.infer<typeof Phase>;

export const Trail = z.object({
  id: TrailId,
  name: Texto,
  /** Frase falada quando a criança toca no lugar. */
  speak: Texto,
  mascot: z.enum(['leo', 'tuca', 'lila', 'pingo', 'nina', 'bia', 'biju']),
  color: z.enum(['verde', 'lilas', 'pessego', 'azul', 'rosa', 'amarelo', 'coral']),
  icon: Picture,
  phases: z.array(Phase).min(1),
});
export type Trail = z.infer<typeof Trail>;

export const TrailsFile = z.array(Trail).length(TRAIL_IDS.length);
