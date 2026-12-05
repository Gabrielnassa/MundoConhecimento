/**
 * Esquema do conteúdo (atividades e trilhas), validado com Zod.
 * Novas atividades entram editando os JSON em `src/content/` — sem mexer em código.
 * Regras de linguagem também são checadas aqui (ex.: nada de "errado").
 */
import { z } from 'zod';

export const TRAIL_IDS = ['primeiros-passos', 'letras', 'numeros', 'dia-a-dia'] as const;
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
  .regex(/^(emoji|shape|color|face|text|dots|money|mascot|img|many|price):.+/, 'Imagem inválida');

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
  ])
  .superRefine((a, ctx) => {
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
  mascot: z.enum(['leo', 'tuca', 'lila', 'pingo', 'nina']),
  color: z.enum(['verde', 'lilas', 'pessego', 'azul']),
  icon: Picture,
  phases: z.array(Phase).min(1),
});
export type Trail = z.infer<typeof Trail>;

export const TrailsFile = z.array(Trail).length(4);
