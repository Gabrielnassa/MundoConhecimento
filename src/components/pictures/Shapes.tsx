import { corHex } from './palette';

const STROKE = '#1F2A44';

/** Formas geométricas. `forma`: circulo | quadrado | triangulo | retangulo | estrela | coracao | losango | lua. */
export function ShapeSvg({ forma, cor, traco = 5 }: { forma: string; cor: string; traco?: number }) {
  const fill = corHex(cor);
  const common = { fill, stroke: STROKE, strokeWidth: traco, strokeLinejoin: 'round' as const };
  let el: React.ReactNode;
  switch (forma) {
    case 'circulo':
      el = <circle cx="50" cy="50" r="38" {...common} />;
      break;
    case 'quadrado':
      el = <rect x="14" y="14" width="72" height="72" rx="6" {...common} />;
      break;
    case 'retangulo':
      el = <rect x="6" y="27" width="88" height="46" rx="6" {...common} />;
      break;
    case 'triangulo':
      el = <path d="M50 10 L90 86 L10 86 Z" {...common} />;
      break;
    case 'estrela':
      el = <path d="M50 8 L61 38 L93 38 L67 57 L77 89 L50 70 L23 89 L33 57 L7 38 L39 38 Z" {...common} />;
      break;
    case 'coracao':
      el = (
        <path
          d="M50 86 C20 64 8 48 8 32 C8 18 19 9 31 9 C40 9 47 14 50 22 C53 14 60 9 69 9 C81 9 92 18 92 32 C92 48 80 64 50 86 Z"
          {...common}
        />
      );
      break;
    case 'losango':
      el = <path d="M50 6 L90 50 L50 94 L10 50 Z" {...common} />;
      break;
    case 'lua':
      el = <path d="M62 8 A42 42 0 1 0 92 66 A34 34 0 1 1 62 8 Z" {...common} />;
      break;
    default:
      el = <circle cx="50" cy="50" r="38" {...common} />;
  }
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      {el}
    </svg>
  );
}

/** Mancha de tinta para aprender cores. */
export function ColorBlobSvg({ cor }: { cor: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <path
        d="M50 8 C66 8 72 18 82 22 C94 27 94 42 90 52 C86 62 92 74 82 84 C72 94 58 88 48 92 C36 96 22 92 16 80 C10 68 4 58 10 46 C16 34 12 24 24 16 C34 9 40 8 50 8 Z"
        fill={corHex(cor)}
        stroke={STROKE}
        strokeWidth={5}
      />
      <ellipse cx="36" cy="32" rx="9" ry="6" fill="#fff" opacity="0.45" />
    </svg>
  );
}

/** Pontinhos como num dado (associar quantidade ↔ número). Até 10. */
export function DotsSvg({ n }: { n: number }) {
  const pos: Record<number, [number, number][]> = {
    1: [[50, 50]],
    2: [
      [30, 30],
      [70, 70],
    ],
    3: [
      [25, 25],
      [50, 50],
      [75, 75],
    ],
    4: [
      [30, 30],
      [70, 30],
      [30, 70],
      [70, 70],
    ],
    5: [
      [27, 27],
      [73, 27],
      [50, 50],
      [27, 73],
      [73, 73],
    ],
    6: [
      [30, 22],
      [70, 22],
      [30, 50],
      [70, 50],
      [30, 78],
      [70, 78],
    ],
  };
  // Acima de 6: duas fileiras centralizadas (fácil de contar).
  const twoRows = (total: number): [number, number][] => {
    const top = Math.ceil(total / 2);
    const row = (count: number, y: number) =>
      Array.from({ length: count }, (_, i) => [50 + (i - (count - 1) / 2) * 17, y] as [number, number]);
    return [...row(top, 34), ...row(total - top, 66)];
  };
  const pts = pos[n] ?? twoRows(Math.min(n, 10));
  const r = n > 6 ? 7 : 9;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <rect x="4" y="4" width="92" height="92" rx="16" fill="#fff" stroke={STROKE} strokeWidth={4} />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={STROKE} />
      ))}
    </svg>
  );
}

/** Dinheiro do Real (ilustração simplificada, não é reprodução de cédula). */
export function MoneySvg({ id }: { id: string }) {
  const moedas: Record<string, { label: string; fill: string; ring?: string }> = {
    'moeda-10c': { label: '10', fill: '#D9A441' },
    'moeda-25c': { label: '25', fill: '#D9A441' },
    'moeda-50c': { label: '50', fill: '#C8CDD2' },
    'moeda-1': { label: '1', fill: '#C8CDD2', ring: '#D9A441' },
  };
  const notas: Record<string, { label: string; fill: string }> = {
    'nota-2': { label: '2', fill: '#8FB8DE' },
    'nota-5': { label: '5', fill: '#C9A3D6' },
    'nota-10': { label: '10', fill: '#E7A07C' },
    'nota-20': { label: '20', fill: '#F2D16B' },
  };
  const m = moedas[id];
  if (m) {
    const centavos = id !== 'moeda-1';
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill={m.ring ?? m.fill} stroke={STROKE} strokeWidth={4} />
        <circle
          cx="50"
          cy="50"
          r={m.ring ? 30 : 36}
          fill={m.fill}
          stroke={STROKE}
          strokeWidth={2}
          opacity={0.95}
        />
        <text
          x="50"
          y={centavos ? 52 : 60}
          textAnchor="middle"
          fontSize={centavos ? 30 : 36}
          fontWeight={700}
          fill={STROKE}
          fontFamily="Fredoka, Nunito, sans-serif"
        >
          {m.label}
        </text>
        {centavos ? (
          <text x="50" y="72" textAnchor="middle" fontSize={11} fill={STROKE} fontFamily="Nunito, sans-serif">
            centavos
          </text>
        ) : (
          <text x="50" y="34" textAnchor="middle" fontSize={11} fill={STROKE} fontFamily="Nunito, sans-serif">
            real
          </text>
        )}
      </svg>
    );
  }
  const n = notas[id] ?? { label: '?', fill: '#ddd' };
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <rect x="4" y="24" width="92" height="52" rx="6" fill={n.fill} stroke={STROKE} strokeWidth={4} />
      <circle cx="30" cy="50" r="14" fill="#fff" opacity={0.6} />
      <text
        x="68"
        y="62"
        textAnchor="middle"
        fontSize={30}
        fontWeight={700}
        fill={STROKE}
        fontFamily="Fredoka, Nunito, sans-serif"
      >
        {n.label}
      </text>
      <text x="68" y="36" textAnchor="middle" fontSize={10} fill={STROKE} fontFamily="Nunito, sans-serif">
        reais
      </text>
    </svg>
  );
}
