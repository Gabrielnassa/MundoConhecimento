import type { SceneKind } from '@/components/pictures/SceneBackground';
import type { SCENE_PLACES } from '@/content/schema';

type Lugar = (typeof SCENE_PLACES)[number];
type Ponto = [number, number];

/** Onde cada figura fica na página (centro, em % da cena), sem se encostar. */
const LUGARES: Record<Lugar, Ponto[]> = {
  chao: [
    [18, 70],
    [42, 80],
    [66, 68],
    [86, 82],
  ],
  agua: [
    [14, 56],
    [38, 56],
    [62, 56],
    [86, 56],
  ],
  ceu: [
    [34, 18],
    [58, 15],
    [82, 18],
    [12, 20],
  ],
};

/** Ajustes de cada fundo (na praia, o chão é a areia lá embaixo; no quarto, o céu é a janela). */
const POR_FUNDO: Partial<Record<SceneKind, Partial<Record<Lugar, Ponto[]>>>> = {
  mar: {
    // O sol desenhado fica no canto de cima, à esquerda.
    ceu: [
      [58, 18],
      [82, 18],
      [36, 20],
    ],
    chao: [
      [16, 86],
      [40, 87],
      [64, 86],
      [86, 87],
    ],
  },
  quarto: {
    ceu: [
      [21, 24],
      [52, 18],
      [80, 20],
    ],
  },
};

/** Posição de cada figura: o peixe na água, o sol no céu, o resto no chão. */
export function posicoes(
  kind: SceneKind,
  ids: string[],
  places: Partial<Record<string, Lugar>> = {},
): Ponto[] {
  const usados: Record<Lugar, number> = { chao: 0, agua: 0, ceu: 0 };
  return ids.map((id) => {
    const lugar = places[id] ?? 'chao';
    const lista = POR_FUNDO[kind]?.[lugar] ?? LUGARES[lugar];
    const i = usados[lugar]++;
    return lista[i] ?? LUGARES.chao[i % 4] ?? [50, 70];
  });
}
