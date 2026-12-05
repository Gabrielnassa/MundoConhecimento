/**
 * Sons da fala que a fono pode escolher como foco do treino.
 * Sem imports: os scripts em Node também usam esta lista.
 * `exemplo`: palavra curta que começa com o som (para o adulto reconhecer).
 */
export const SONS = [
  { id: 'a', label: 'A', exemplo: 'avião', grupo: 'vogal' },
  { id: 'e', label: 'E', exemplo: 'elefante', grupo: 'vogal' },
  { id: 'i', label: 'I', exemplo: 'igreja', grupo: 'vogal' },
  { id: 'o', label: 'O', exemplo: 'ovo', grupo: 'vogal' },
  { id: 'u', label: 'U', exemplo: 'uva', grupo: 'vogal' },
  { id: 'p', label: 'P', exemplo: 'pato', grupo: 'boca' },
  { id: 'b', label: 'B', exemplo: 'bola', grupo: 'boca' },
  { id: 'm', label: 'M', exemplo: 'mamãe', grupo: 'boca' },
  { id: 't', label: 'T', exemplo: 'tomate', grupo: 'lingua' },
  { id: 'd', label: 'D', exemplo: 'dado', grupo: 'lingua' },
  { id: 'n', label: 'N', exemplo: 'nariz', grupo: 'lingua' },
  { id: 'l', label: 'L', exemplo: 'leite', grupo: 'lingua' },
  { id: 'k', label: 'C / QU', exemplo: 'casa', grupo: 'fundo' },
  { id: 'g', label: 'G', exemplo: 'gato', grupo: 'fundo' },
  { id: 'f', label: 'F', exemplo: 'faca', grupo: 'sopro' },
  { id: 'v', label: 'V', exemplo: 'vaca', grupo: 'sopro' },
  { id: 's', label: 'S', exemplo: 'sapo', grupo: 'sopro' },
  { id: 'z', label: 'Z', exemplo: 'zebra', grupo: 'sopro' },
  { id: 'x', label: 'X / CH', exemplo: 'chave', grupo: 'sopro' },
  { id: 'j', label: 'J', exemplo: 'janela', grupo: 'sopro' },
  { id: 'r', label: 'R forte', exemplo: 'rato', grupo: 'outros' },
  { id: 'lh', label: 'LH', exemplo: 'olho', grupo: 'outros' },
  { id: 'nh', label: 'NH', exemplo: 'ninho', grupo: 'outros' },
] as const;

export type SomId = (typeof SONS)[number]['id'];

export const GRUPOS_SOM: Record<(typeof SONS)[number]['grupo'], string> = {
  vogal: 'Vogais',
  boca: 'Lábios (P, B, M)',
  lingua: 'Ponta da língua (T, D, N, L)',
  fundo: 'Fundo da boca (C, G)',
  sopro: 'Sopro (F, V, S, Z, X, J)',
  outros: 'Outros',
};

export const SOM_IDS: readonly string[] = SONS.map((s) => s.id);
