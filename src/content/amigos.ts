/**
 * Recompensa "Meus amigos": a cada `ESTRELAS_POR_AMIGO` estrelas, o baú de
 * surpresas traz um bichinho novo para a fazendinha da criança. Tocar no
 * bicho faz ele dizer o próprio som ("A vaca faz muuu!"): onomatopeias são
 * um bom treino de fala (sons compridos, sílabas repetidas).
 * Sem imports (o script de áudio usa no Node).
 */
export type Amigo = { id: string; emoji: string; nome: string; artigo: 'o' | 'a'; som: string };

export const ESTRELAS_POR_AMIGO = 8;

export const AMIGOS: Amigo[] = [
  { id: 'vaca', emoji: '🐮', nome: 'vaca', artigo: 'a', som: 'muuu' },
  { id: 'gato', emoji: '🐱', nome: 'gato', artigo: 'o', som: 'miau' },
  { id: 'cachorro', emoji: '🐶', nome: 'cachorro', artigo: 'o', som: 'au au' },
  { id: 'pato', emoji: '🦆', nome: 'pato', artigo: 'o', som: 'quá quá' },
  { id: 'porquinho', emoji: '🐷', nome: 'porquinho', artigo: 'o', som: 'óinc óinc' },
  { id: 'ovelha', emoji: '🐑', nome: 'ovelha', artigo: 'a', som: 'méé' },
  { id: 'pintinho', emoji: '🐤', nome: 'pintinho', artigo: 'o', som: 'piu piu' },
  { id: 'galinha', emoji: '🐔', nome: 'galinha', artigo: 'a', som: 'có có có' },
  { id: 'abelha', emoji: '🐝', nome: 'abelha', artigo: 'a', som: 'zzzz' },
  { id: 'cobra', emoji: '🐍', nome: 'cobra', artigo: 'a', som: 'ssss' },
  { id: 'sapo', emoji: '🐸', nome: 'sapo', artigo: 'o', som: 'croac' },
  { id: 'cavalo', emoji: '🐴', nome: 'cavalo', artigo: 'o', som: 'iiirrí' },
  { id: 'leao', emoji: '🦁', nome: 'leão', artigo: 'o', som: 'rooar' },
  { id: 'macaco', emoji: '🐵', nome: 'macaco', artigo: 'o', som: 'uh uh ah ah' },
  { id: 'coruja', emoji: '🦉', nome: 'coruja', artigo: 'a', som: 'uuu uuu' },
  { id: 'elefante', emoji: '🐘', nome: 'elefante', artigo: 'o', som: 'fuuum' },
  { id: 'galo', emoji: '🐓', nome: 'galo', artigo: 'o', som: 'cocoricó' },
  { id: 'lobo', emoji: '🐺', nome: 'lobo', artigo: 'o', som: 'auuuu' },
  { id: 'urso', emoji: '🐻', nome: 'urso', artigo: 'o', som: 'grrr' },
  { id: 'rato', emoji: '🐭', nome: 'ratinho', artigo: 'o', som: 'quii quii' },
  { id: 'peixe', emoji: '🐟', nome: 'peixe', artigo: 'o', som: 'blub blub' },
  { id: 'passarinho', emoji: '🐦', nome: 'passarinho', artigo: 'o', som: 'fiu fiu' },
  { id: 'tigre', emoji: '🐯', nome: 'tigre', artigo: 'o', som: 'rrrr' },
  { id: 'pinguim', emoji: '🐧', nome: 'pinguim', artigo: 'o', som: 'quec quec' },
];

/** Quantos amigos a criança já ganhou com estas estrelas. */
export function amigosGanhos(estrelas: number): number {
  return Math.max(0, Math.min(AMIGOS.length, Math.floor(estrelas / ESTRELAS_POR_AMIGO)));
}

/** Estrelas que faltam para o próximo amigo (null se já ganhou todos). */
export function faltamParaProximo(estrelas: number): number | null {
  if (amigosGanhos(estrelas) >= AMIGOS.length) return null;
  return ESTRELAS_POR_AMIGO - (estrelas % ESTRELAS_POR_AMIGO);
}
