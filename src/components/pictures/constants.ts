import type { MascotId } from './Mascots';

export const EMOCOES = ['feliz', 'triste', 'bravo', 'surpreso', 'medo', 'calmo'] as const;
export type Emocao = (typeof EMOCOES)[number];

export const MASCOT_NAMES: Record<MascotId, string> = {
  leo: 'Leo',
  tuca: 'Tuca',
  lila: 'Lila',
  pingo: 'Pingo',
  nina: 'Nina',
  bia: 'Bia',
  biju: 'Biju',
};
