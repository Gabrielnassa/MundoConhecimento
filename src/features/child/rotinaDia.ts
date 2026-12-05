/** Chave local do dia da rotina (apagada junto com a criança). */
export const rotinaKey = (childId: string) => `rotinaDia:${childId}`;

/** Data de hoje no fuso do aparelho (AAAA-MM-DD). */
export function hojeLocal(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
