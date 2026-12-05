/** Cores do CONTEÚDO (ensinar cores). Não confundir com a paleta da interface. */
export const CORES_CONTEUDO = {
  vermelho: { hex: '#E0352B', nome: 'vermelho' },
  azul: { hex: '#1E6FD9', nome: 'azul' },
  amarelo: { hex: '#F7C600', nome: 'amarelo' },
  verde: { hex: '#2E9D4A', nome: 'verde' },
  laranja: { hex: '#F57C00', nome: 'laranja' },
  roxo: { hex: '#8E44AD', nome: 'roxo' },
  rosa: { hex: '#EC6FA8', nome: 'rosa' },
  marrom: { hex: '#8D5524', nome: 'marrom' },
  preto: { hex: '#222222', nome: 'preto' },
  branco: { hex: '#FFFFFF', nome: 'branco' },
  cinza: { hex: '#9AA0A6', nome: 'cinza' },
} as const;

export type CorConteudo = keyof typeof CORES_CONTEUDO;

export function corHex(nome: string): string {
  return (CORES_CONTEUDO as Record<string, { hex: string }>)[nome]?.hex ?? '#9AA0A6';
}

/**
 * Um desenho para cada cor, para quem não distingue bem as cores (daltonismo):
 * o pregador e o cartão da mesma cor levam o mesmo desenho.
 */
export const SIMBOLO_COR: Record<CorConteudo, string> = {
  vermelho: 'coracao',
  azul: 'circulo',
  amarelo: 'estrela',
  verde: 'triangulo',
  laranja: 'quadrado',
  roxo: 'losango',
  rosa: 'lua',
  marrom: 'retangulo',
  preto: 'circulo',
  branco: 'circulo',
  cinza: 'circulo',
};
