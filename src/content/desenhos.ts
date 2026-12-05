/**
 * Desenhos para pintar (lugar "Desenhar"): contornos simples, traço grosso e
 * áreas grandes, feitos à mão aqui (caminhos SVG numa grade 100×100). A
 * criança pinta tocando com o balde. Sem imports.
 */
export type Contorno = { id: string; nome: string; emoji: string; caminhos: string[] };

const circulo = (cx: number, cy: number, r: number) =>
  `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
const elipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

const raios = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  const p = (r: number) => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  return `M ${p(26)} L ${p(40)}`;
});

const petalas = Array.from({ length: 6 }, (_, i) => {
  const a = (i * Math.PI) / 3;
  return circulo(+(50 + 15 * Math.cos(a)).toFixed(1), +(38 + 15 * Math.sin(a)).toFixed(1), 9);
});

const estrela = (() => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 17 : 40;
    return `${(50 + r * Math.cos(a)).toFixed(1)} ${(54 + r * Math.sin(a)).toFixed(1)}`;
  });
  return `M ${pts.join(' L ')} Z`;
})();

export const CONTORNOS: Contorno[] = [
  { id: 'sol', nome: 'Sol', emoji: '☀️', caminhos: [circulo(50, 50, 20), ...raios] },
  {
    id: 'casa',
    nome: 'Casa',
    emoji: '🏠',
    caminhos: [
      'M 22 48 L 50 20 L 78 48 Z',
      'M 27 48 L 27 86 L 73 86 L 73 48',
      'M 44 86 L 44 64 L 56 64 L 56 86',
      'M 31 54 L 40 54 L 40 63 L 31 63 Z',
      'M 60 54 L 69 54 L 69 63 L 60 63 Z',
    ],
  },
  {
    id: 'peixe',
    nome: 'Peixe',
    emoji: '🐟',
    caminhos: [elipse(44, 50, 28, 17), 'M 70 50 L 90 34 L 90 66 Z', circulo(30, 45, 3.5)],
  },
  {
    id: 'flor',
    nome: 'Flor',
    emoji: '🌸',
    caminhos: [...petalas, circulo(50, 38, 7), 'M 50 54 L 50 92', 'M 50 76 Q 64 64 70 72 Q 62 82 50 78'],
  },
  {
    id: 'coracao',
    nome: 'Coração',
    emoji: '❤️',
    caminhos: ['M 50 84 C 20 62 10 40 28 27 C 39 20 48 26 50 34 C 52 26 61 20 72 27 C 90 40 80 62 50 84 Z'],
  },
  { id: 'estrela', nome: 'Estrela', emoji: '⭐', caminhos: [estrela] },
  {
    id: 'carro',
    nome: 'Carro',
    emoji: '🚗',
    caminhos: [
      'M 12 66 L 12 52 L 28 50 L 38 34 L 66 34 L 76 50 L 88 54 L 88 66 Z',
      'M 41 38 L 51 38 L 51 50 L 33 50 Z',
      'M 55 38 L 64 38 L 71 50 L 55 50 Z',
      circulo(30, 68, 9),
      circulo(70, 68, 9),
    ],
  },
  {
    id: 'balao',
    nome: 'Balão',
    emoji: '🎈',
    caminhos: [elipse(50, 38, 22, 27), 'M 46 66 L 54 66 L 50 61 Z', 'M 50 66 Q 44 78 52 86 Q 58 92 50 96'],
  },
  {
    id: 'gato',
    nome: 'Gato',
    emoji: '🐱',
    caminhos: [
      circulo(50, 56, 28),
      'M 27 40 L 25 14 L 44 30',
      'M 73 40 L 75 14 L 56 30',
      circulo(40, 52, 4),
      circulo(60, 52, 4),
      'M 46 63 L 54 63 L 50 68 Z',
      'M 36 66 L 16 62 M 36 70 L 16 74 M 64 66 L 84 62 M 64 70 L 84 74',
    ],
  },
  {
    id: 'borboleta',
    nome: 'Borboleta',
    emoji: '🦋',
    caminhos: [
      elipse(32, 38, 18, 16),
      elipse(68, 38, 18, 16),
      elipse(35, 66, 13, 12),
      elipse(65, 66, 13, 12),
      elipse(50, 52, 4, 26),
      'M 48 27 Q 42 14 36 12 M 52 27 Q 58 14 64 12',
    ],
  },
];

/** Cores grandes do lugar "Desenhar" (nome falado ao tocar). */
export const CORES_DESENHO: { nome: string; hex: string }[] = [
  { nome: 'vermelho', hex: '#E53935' },
  { nome: 'laranja', hex: '#FB8C00' },
  { nome: 'amarelo', hex: '#FDD835' },
  { nome: 'verde', hex: '#43A047' },
  { nome: 'azul', hex: '#1E88E5' },
  { nome: 'roxo', hex: '#8E24AA' },
  { nome: 'rosa', hex: '#F06292' },
  { nome: 'marrom', hex: '#8D6E63' },
  { nome: 'preto', hex: '#263238' },
];

/** Carimbos (um toque = um carimbo). */
export const CARIMBOS = ['⭐', '❤️', '🌸', '🐶', '🦋', '🚗', '🍎', '☀️'];
