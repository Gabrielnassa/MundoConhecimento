/** Meses a mostrar no calendário: do mais recente ao mais antigo com brincadeira (máx. 12). */
export function monthsToShow(days: string[], now: Date): { year: number; month: number }[] {
  const out: { year: number; month: number }[] = [];
  const first = days[0];
  const start = first ? new Date(`${first}T12:00:00`) : now;
  let y = now.getFullYear();
  let m = now.getMonth();
  while (out.length < 12) {
    out.push({ year: y, month: m });
    if (y < start.getFullYear() || (y === start.getFullYear() && m <= start.getMonth())) break;
    m -= 1;
    if (m < 0) {
      m = 11;
      y -= 1;
    }
  }
  return out;
}
