/**
 * "Agora fale!": o que a criança é convidada a dizer depois de um acerto nos
 * outros lugares (a palavra da comemoração: "Gato!", "A de abelha!", "Isso,
 * o nariz!" → "nariz"). Sem imports: scripts/falas.mjs usa direto no Node.
 */

/** Tipos em que a comemoração é uma palavra clara (não "Tudo preso!", "Que dança linda!"). */
const TIPOS = new Set([
  'choose-image',
  'match',
  'word-read',
  'count-tap',
  'trace',
  'body-tap',
  'puzzle',
  'hide',
  'scene',
]);

type ActLike = {
  type: string;
  trail: string;
  celebrate?: string;
  answer?: unknown;
  options?: { id: string; image?: string }[];
  prompt: { image?: string };
  trace?: { image?: string };
  count?: { image: string };
  puzzle?: { image: string };
  hide?: { image: string };
};

export type AlvoFala = { texto: string; imagem?: string };

export function alvoFala(a: ActLike): AlvoFala | null {
  if (a.trail === 'falar' || !TIPOS.has(a.type) || !a.celebrate) return null;
  const inicio = a.celebrate.replace(/[!?.…]+$/u, '').trim();
  // "Isso, o nariz" → "nariz"; "Isso é dinheiro" → "dinheiro"; "É uma bola" → "bola".
  let texto = inicio.replace(/^isso,?\s+/iu, '').replace(/^é\s+/iu, '');
  if (texto !== inicio) texto = texto.replace(/^(?:um|uma|o|a|os|as)\s+/iu, '');
  // "A meia" → "meia"; ficam "A de abelha", "A pipa voa" e "Uma bola" (contagem).
  else if (/^(?:o|a|os|as)\s+\S+$/iu.test(texto) && !/^a\s+de$/iu.test(texto))
    texto = texto.replace(/^\S+\s+/u, '');
  if (!texto || texto.split(/\s+/).length > 3) return null;
  const certa =
    typeof a.answer === 'string' ? a.options?.find((o) => o.id === a.answer)?.image : undefined;
  const imagem = certa ?? a.trace?.image ?? a.count?.image ?? a.puzzle?.image ?? a.hide?.image ?? a.prompt.image;
  return imagem ? { texto, imagem } : { texto };
}

/** Primeiro som da palavra, nos ids de `sons.ts` (para o relatório da fono). */
export function fonemaInicial(palavra: string): string | null {
  const w = palavra
    .trim()
    .toLowerCase()
    .replace(/^h/, '');
  if (!w) return null;
  const duas = w.slice(0, 2);
  if (duas === 'ch') return 'x';
  if (duas === 'lh') return 'lh';
  if (duas === 'nh') return 'nh';
  if (duas === 'qu') return 'k';
  if (duas === 'rr') return 'r';
  const c = w[0]!;
  const seg = w[1] ?? '';
  if (c === 'c') return /[eiéêí]/.test(seg) ? 's' : 'k';
  if (c === 'g') return /[eiéêí]/.test(seg) ? 'j' : 'g';
  if (c === 'ç') return 's';
  const base = c.normalize('NFD').replace(/[̀-ͯ]/g, '');
  if ('aeiou'.includes(base)) return base;
  if ('pbmtdnlfvszxjr'.includes(base)) return base;
  if (base === 'k') return 'k';
  return null;
}
