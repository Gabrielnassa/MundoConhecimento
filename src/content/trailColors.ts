import type { Trail } from './schema';

/** Classes de cor de cada trilha (preenchimento pastel + contorno escuro). */
export const TRAIL_BG: Record<Trail['color'], string> = {
  verde: 'bg-verde-claro',
  lilas: 'bg-lilas-claro',
  pessego: 'bg-pessego-claro',
  azul: 'bg-azul-claro',
  rosa: 'bg-rosa-claro',
  amarelo: 'bg-amarelo-claro',
  coral: 'bg-coral-claro',
};

export const TRAIL_INK: Record<Trail['color'], string> = {
  verde: 'var(--color-verde)',
  lilas: 'var(--color-lilas)',
  pessego: 'var(--color-pessego)',
  azul: 'var(--color-azul)',
  rosa: 'var(--color-rosa)',
  amarelo: 'var(--color-amarelo)',
  coral: 'var(--color-coral)',
};
