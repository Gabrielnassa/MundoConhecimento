/**
 * Peças de roupa do "Vista-se": nome falado, figura do botão e o que precisa
 * estar vestido antes (o sapato vem depois da meia e da calça ou bermuda; o
 * casaco, depois da camiseta ou do vestido). Sem imports: os scripts do Node
 * (falas.mjs) também leem este arquivo.
 */
export type Roupa =
  | 'camiseta'
  | 'bermuda'
  | 'calca'
  | 'vestido'
  | 'meia'
  | 'sapato'
  | 'casaco'
  | 'bone';

export const ROUPAS: Record<Roupa, { nome: string; emoji: string; antes: Roupa[] }> = {
  camiseta: { nome: 'camiseta', emoji: '👕', antes: [] },
  bermuda: { nome: 'bermuda', emoji: '🩳', antes: [] },
  calca: { nome: 'calça', emoji: '👖', antes: [] },
  vestido: { nome: 'vestido', emoji: '👗', antes: [] },
  meia: { nome: 'meia', emoji: '🧦', antes: [] },
  sapato: { nome: 'sapato', emoji: '👟', antes: ['meia', 'calca', 'bermuda'] },
  casaco: { nome: 'casaco', emoji: '🧥', antes: ['camiseta', 'vestido'] },
  bone: { nome: 'boné', emoji: '🧢', antes: [] },
};

/** Pode vestir agora? Só conta o que faz parte desta roupa (`pecas`). */
export function podeVestir(peca: Roupa, vestidas: readonly Roupa[], pecas: readonly Roupa[]): boolean {
  return ROUPAS[peca].antes.every((a) => !pecas.includes(a) || vestidas.includes(a));
}
