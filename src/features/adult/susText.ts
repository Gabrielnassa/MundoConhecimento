/** System Usability Scale (Brooke, 1996), adaptação em português para "o app". */
export const SUS_ITENS = [
  'Eu acho que gostaria de usar este app com frequência.',
  'Eu achei o app desnecessariamente complicado.',
  'Eu achei o app fácil de usar.',
  'Eu acho que precisaria de ajuda de uma pessoa com conhecimento técnico para usar o app.',
  'Eu achei que as várias partes do app estão bem integradas.',
  'Eu achei que o app tem muitas coisas inconsistentes.',
  'Eu imagino que a maioria das pessoas aprenderia a usar este app rapidamente.',
  'Eu achei o app muito trabalhoso de usar.',
  'Eu me senti confiante ao usar o app.',
  'Eu precisei aprender muitas coisas antes de conseguir usar o app.',
] as const;

export const SUS_ESCALA = [
  { value: 1, label: 'Discordo totalmente' },
  { value: 2, label: 'Discordo' },
  { value: 3, label: 'Neutro' },
  { value: 4, label: 'Concordo' },
  { value: 5, label: 'Concordo totalmente' },
] as const;

/** Leitura da pontuação (Bangor, Kortum e Miller, 2009). */
export function susLeitura(score: number): string {
  if (score >= 85) return 'excelente';
  if (score >= 72) return 'boa';
  if (score >= 68) return 'acima da média (68)';
  if (score >= 51) return 'aceitável, com pontos a melhorar';
  return 'abaixo do esperado';
}
