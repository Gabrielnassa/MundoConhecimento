import { useState } from 'react';
import { fmtMinutes } from '@/engine/report';

type Week = { start: Date; minutes: number };

const W = 640;
const H = 220;
const PAD = { top: 24, right: 8, bottom: 32, left: 40 };
const BAR = 24;

/** Topo do eixo com metade "redonda" (marcas em 0, metade e topo). */
function niceMax(v: number) {
  for (const step of [10, 20, 30, 40, 60, 90, 120, 180, 240, 360, 480, 600]) if (v <= step) return step;
  return Math.ceil(v / 200) * 200;
}

const fmt = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

/** Coluna com topo arredondado (4 px) e base reta, crescendo da linha de base. */
function columnPath(x: number, y: number, w: number, h: number) {
  const r = Math.min(4, h, w / 2);
  if (h <= 0) return '';
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}

/** Minutos brincados por semana (uma série; rótulo só na semana atual; dica ao passar o dedo/mouse). */
export function WeeklyColumns({ weeks }: { weeks: Week[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(1, ...weeks.map((w) => w.minutes)));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const band = plotW / weeks.length;
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const ticks = [0, max / 2, max];
  const last = weeks.length - 1;
  const label = (i: number) => (i === last ? 'Esta semana' : fmt(weeks[i]!.start));
  const h = hover !== null ? weeks[hover] : undefined;

  return (
    <figure className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Minutos por semana. Esta semana: ${fmtMinutes(weeks[last]?.minutes ?? 0)}.`}
        data-testid="grafico-semanas"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(t)}
              y2={y(t)}
              stroke="var(--color-grafico-grade)"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 8}
              y={y(t)}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={12}
              fill="var(--color-tinta-suave)"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {t}
            </text>
          </g>
        ))}
        {weeks.map((w, i) => {
          const cx = PAD.left + band * i + band / 2;
          const top = y(w.minutes);
          return (
            <g
              key={i}
              tabIndex={0}
              role="img"
              aria-label={`${label(i)}: ${fmtMinutes(w.minutes)}`}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="outline-none"
            >
              <rect x={cx - band / 2} y={PAD.top} width={band} height={plotH} fill="transparent" />
              <path
                d={columnPath(cx - BAR / 2, top, BAR, PAD.top + plotH - top)}
                fill="var(--color-grafico)"
                opacity={hover === null || hover === i ? 1 : 0.55}
              />
              {i === last && w.minutes > 0 && (
                <text
                  x={cx}
                  y={top - 6}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  fill="var(--color-tinta)"
                >
                  {Math.round(w.minutes) || '<1'}
                </text>
              )}
              <text
                x={cx}
                y={H - 10}
                textAnchor="middle"
                fontSize={12}
                fill="var(--color-tinta-suave)"
                fontWeight={i === last ? 700 : 400}
              >
                {label(i)}
              </text>
            </g>
          );
        })}
      </svg>
      {h && hover !== null && (
        <div
          role="status"
          className="pointer-events-none absolute top-0 rounded-lg whitespace-nowrap border border-tinta/15 bg-cartao px-3 py-2 text-sm shadow-md"
          style={{
            left: `${((PAD.left + band * hover + band / 2) / W) * 100}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <strong className="block text-base">{fmtMinutes(h.minutes)}</strong>
          <span className="text-tinta-suave">semana de {fmt(h.start)}</span>
        </div>
      )}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer font-bold text-azul">Ver como tabela</summary>
        <table className="mt-2 w-full max-w-sm text-left">
          <thead>
            <tr>
              <th className="py-1">Semana de</th>
              <th className="py-1 text-right">Minutos</th>
            </tr>
          </thead>
          <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
            {weeks.map((w, i) => (
              <tr key={i} className="border-t border-tinta/10">
                <td className="py-1">{fmt(w.start)}</td>
                <td className="py-1 text-right">{w.minutes.toLocaleString('pt-BR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
