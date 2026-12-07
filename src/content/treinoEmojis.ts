/**
 * Figuras para as palavras próprias do treino da fono. Se a palavra já está
 * no banco de vocabulário, a figura vem de lá; senão, o adulto escolhe uma
 * destas (emoji, sem foto).
 */
import vocabulario from './vocabulario.json';

export const EMOJIS_TREINO = [
  '⭐',
  '🪆',
  '⚽',
  '🎈',
  '🧸',
  '🚗',
  '🐶',
  '🐱',
  '🐟',
  '🐦',
  '🍎',
  '🍌',
  '🍞',
  '🥛',
  '💧',
  '🍪',
  '🏠',
  '👟',
  '👕',
  '🛏️',
  '📚',
  '🎵',
  '🌞',
  '🌙',
] as const;

const DO_BANCO = new Map<string, string>();
for (const t of vocabulario.temas)
  for (const p of t.palavras) {
    const emoji = p.img.startsWith('emoji:') ? p.img.slice(6).replace(/@.*$/, '') : '';
    if (emoji) DO_BANCO.set(p.nome.toLowerCase(), emoji);
  }

/** Figura da palavra no banco de vocabulário ("gato" → 🐱), se houver. */
export function emojiDaPalavra(palavra: string): string | undefined {
  return DO_BANCO.get(palavra.trim().toLowerCase());
}
