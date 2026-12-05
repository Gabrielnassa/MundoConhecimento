import { monthsToShow } from './calendar';

describe('calendário de dias brincados', () => {
  it('sem dias: mostra só o mês atual', () => {
    expect(monthsToShow([], new Date(2026, 11, 5))).toEqual([{ year: 2026, month: 11 }]);
  });
  it('do mês atual até o primeiro mês com brincadeira (virando o ano)', () => {
    expect(monthsToShow(['2026-11-20', '2026-12-01'], new Date(2027, 0, 3))).toEqual([
      { year: 2027, month: 0 },
      { year: 2026, month: 11 },
      { year: 2026, month: 10 },
    ]);
  });
  it('no máximo 12 meses', () => {
    expect(monthsToShow(['2020-01-01'], new Date(2026, 11, 5))).toHaveLength(12);
  });
});
