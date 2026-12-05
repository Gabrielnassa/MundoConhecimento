import type { ReactNode } from 'react';

/** Número de destaque: rótulo, valor e uma linha de contexto opcional. */
export function StatTile({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-tinta/15 bg-cartao p-4" data-testid={`kpi-${label}`}>
      <p className="text-sm font-bold text-tinta-suave">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-tinta">{value}</p>
      {note && <p className="mt-1 text-sm text-tinta-suave">{note}</p>}
    </div>
  );
}
