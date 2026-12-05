/**
 * Prancha de comunicação ("Falar com figuras"): a criança que ainda fala
 * pouco (síndrome de Down, autismo) toca nas figuras e o app fala por ela;
 * as figuras formam uma frase ("Quero" + "Água"). Comunicação alternativa
 * com figuras ajuda a fala a vir, não atrapalha (ver docs/pesquisa-atividades.md).
 * `fem` é a forma usada quando o adulto escolheu "menina" no perfil.
 * Sem imports (o script de áudio usa no Node).
 */
export type Cartao = { texto: string; emoji: string; fem?: string };
export type CategoriaPrancha = { id: string; nome: string; emoji: string; cartoes: Cartao[] };

export const PRANCHA: CategoriaPrancha[] = [
  {
    id: 'quero',
    nome: 'Eu quero',
    emoji: '🙋',
    cartoes: [
      { texto: 'Eu quero', emoji: '🙋' },
      { texto: 'Não quero', emoji: '🙅' },
      { texto: 'Mais', emoji: '➕' },
      { texto: 'Acabou', emoji: '✋' },
      { texto: 'Ajuda', emoji: '🆘' },
      { texto: 'Sim', emoji: '👍' },
      { texto: 'Não', emoji: '👎' },
      { texto: 'Por favor', emoji: '🙏' },
      { texto: 'Obrigado', emoji: '💛', fem: 'Obrigada' },
    ],
  },
  {
    id: 'comer',
    nome: 'Comer',
    emoji: '🍎',
    cartoes: [
      { texto: 'Água', emoji: '💧' },
      { texto: 'Leite', emoji: '🥛' },
      { texto: 'Suco', emoji: '🧃' },
      { texto: 'Pão', emoji: '🍞' },
      { texto: 'Banana', emoji: '🍌' },
      { texto: 'Maçã', emoji: '🍎' },
      { texto: 'Biscoito', emoji: '🍪' },
      { texto: 'Arroz e feijão', emoji: '🍚' },
      { texto: 'Estou com fome', emoji: '😋' },
    ],
  },
  {
    id: 'sinto',
    nome: 'Eu sinto',
    emoji: '😊',
    cartoes: [
      { texto: 'Feliz', emoji: '😀' },
      { texto: 'Triste', emoji: '😢' },
      { texto: 'Bravo', emoji: '😠', fem: 'Brava' },
      { texto: 'Com medo', emoji: '😨' },
      { texto: 'Cansado', emoji: '🥱', fem: 'Cansada' },
      { texto: 'Dói aqui', emoji: '🤕' },
      { texto: 'Com sono', emoji: '😴' },
      { texto: 'Com frio', emoji: '🥶' },
      { texto: 'Com calor', emoji: '🥵' },
    ],
  },
  {
    id: 'brincar',
    nome: 'Brincar',
    emoji: '🧸',
    cartoes: [
      { texto: 'Brincar', emoji: '🧸' },
      { texto: 'Bola', emoji: '⚽' },
      { texto: 'Boneca', emoji: '🪆' },
      { texto: 'Carrinho', emoji: '🚗' },
      { texto: 'Desenhar', emoji: '🎨' },
      { texto: 'Música', emoji: '🎵' },
      { texto: 'Livro', emoji: '📖' },
      { texto: 'Parque', emoji: '🛝' },
      { texto: 'Quebra-cabeça', emoji: '🧩' },
    ],
  },
  {
    id: 'pessoas',
    nome: 'Pessoas',
    emoji: '👪',
    cartoes: [
      { texto: 'Eu', emoji: '🧒' },
      { texto: 'Mamãe', emoji: '👩' },
      { texto: 'Papai', emoji: '👨' },
      { texto: 'Vovó', emoji: '👵' },
      { texto: 'Vovô', emoji: '👴' },
      { texto: 'Irmão', emoji: '👦' },
      { texto: 'Irmã', emoji: '👧' },
      { texto: 'Professora', emoji: '👩‍🏫' },
      { texto: 'Amigo', emoji: '🤝', fem: 'Amiga' },
    ],
  },
  {
    id: 'lugares',
    nome: 'Ir para',
    emoji: '🏠',
    cartoes: [
      { texto: 'Banheiro', emoji: '🚽' },
      { texto: 'Casa', emoji: '🏠' },
      { texto: 'Escola', emoji: '🏫' },
      { texto: 'Dormir', emoji: '🛏️' },
      { texto: 'Lá fora', emoji: '🌳' },
      { texto: 'Carro', emoji: '🚙' },
      { texto: 'Tomar banho', emoji: '🛁' },
      { texto: 'Lavar a mão', emoji: '🧼' },
      { texto: 'Abraço', emoji: '🤗' },
    ],
  },
];

/** Máximo de figuras na frase (frases curtas). */
export const MAX_FRASE = 6;

/** Texto do cartão para esta criança (forma feminina quando o adulto escolheu "menina"). */
export const textoDoCartao = (c: Cartao, tratamento?: string) =>
  (tratamento === 'menina' && c.fem) || c.texto;
