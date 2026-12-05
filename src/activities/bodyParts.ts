import { BODY_PARTS, type BodyView } from '@/content/schema';

/** Retângulo no sistema de coordenadas do desenho (viewBox). */
export type Region = { x: number; y: number; w: number; h: number };

export const BODY_VIEWBOX: Record<BodyView, { w: number; h: number }> = {
  rosto: { w: 400, h: 440 },
  corpo: { w: 300, h: 400 },
};

/**
 * Áreas de toque de cada parte (sem sobreposição). Partes em par (mãos,
 * braços, orelhas) têm duas áreas. Tamanhos pensados para ≥ 64 px com o
 * desenho na largura mínima de celular (~320 px).
 */
export const BODY_REGIONS: Record<string, Region[]> = {
  cabelo: [{ x: 60, y: 10, w: 280, h: 96 }],
  olhos: [{ x: 84, y: 108, w: 232, h: 82 }],
  nariz: [{ x: 136, y: 192, w: 128, h: 80 }],
  boca: [{ x: 110, y: 274, w: 180, h: 82 }],
  orelha: [
    { x: 0, y: 160, w: 80, h: 130 },
    { x: 320, y: 160, w: 80, h: 130 },
  ],
  cabeca: [{ x: 96, y: 0, w: 108, h: 106 }],
  mao: [
    { x: 0, y: 4, w: 84, h: 72 },
    { x: 216, y: 4, w: 84, h: 72 },
  ],
  braco: [
    { x: 14, y: 82, w: 80, h: 80 },
    { x: 206, y: 82, w: 80, h: 80 },
  ],
  barriga: [{ x: 98, y: 116, w: 104, h: 116 }],
  perna: [{ x: 84, y: 240, w: 132, h: 88 }],
  pe: [{ x: 44, y: 332, w: 212, h: 68 }],
};

/** Nome falado/lido de cada parte. */
export const BODY_NAMES: Record<string, string> = {
  cabelo: 'cabelo',
  olhos: 'olhos',
  nariz: 'nariz',
  boca: 'boca',
  orelha: 'orelha',
  cabeca: 'cabeça',
  mao: 'mão',
  braco: 'braço',
  barriga: 'barriga',
  perna: 'perna',
  pe: 'pé',
};

/** Alvo mínimo da área da criança (px). */
const ALVO_MIN = 64;

/** Menor lado das áreas de toque de uma figura (unidades do viewBox). */
export function menorArea(view: BodyView): number {
  return Math.min(...BODY_PARTS[view].flatMap((p) => (BODY_REGIONS[p] ?? []).map((r) => Math.min(r.w, r.h))));
}

/** Largura mínima da figura (px) para nenhuma área ficar menor que 64 px. */
export function larguraMinima(view: BodyView): number {
  return Math.ceil((ALVO_MIN / menorArea(view)) * BODY_VIEWBOX[view].w);
}

/**
 * Largura da figura: cabe na tela sem rolar (altura disponível) e não passa
 * de 26rem, mas nunca fica tão pequena que uma área de toque tenha < 64 px
 * (em tela baixa, a página rola).
 */
export function larguraFigura(view: BodyView): string {
  const { w, h } = BODY_VIEWBOX[view];
  return `max(${larguraMinima(view)}px, min(100%, 26rem, calc((100dvh - 16rem) * ${w / h})))`;
}
