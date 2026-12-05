type Row = { id: string; name: string; detail?: string; value: number };

/** Uma barra por linha (0–100%), trilho do mesmo tom; número na ponta. */
export function MeterList({ rows, label }: { rows: Row[]; label: string }) {
  return (
    <ul className="flex flex-col gap-3" aria-label={label}>
      {rows.map((r) => (
        <li
          key={r.id}
          className="grid grid-cols-[minmax(8rem,12rem)_1fr_3.5rem] items-center gap-3"
          data-meter={r.id}
        >
          <span className="text-base leading-tight">
            <span className="font-bold">{r.name}</span>
            {r.detail && <span className="block text-sm text-tinta-suave">{r.detail}</span>}
          </span>
          <span
            className="relative h-3 overflow-hidden rounded-full bg-grafico-trilho"
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={r.value}
            aria-label={`${r.name}: ${r.value}%`}
          >
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-grafico"
              style={{ width: `${r.value}%` }}
            />
          </span>
          <span className="text-right text-base font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {r.value}%
          </span>
        </li>
      ))}
    </ul>
  );
}
