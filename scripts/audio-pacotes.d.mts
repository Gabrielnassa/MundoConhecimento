export const LIMITE_PACOTE: number;
export function montarPacotes(
  arquivos: { path: string; size: number }[],
  limite?: number,
): { nome: string; arquivos: { path: string; inicio: number; tamanho: number }[] }[];
