import { corHex } from './palette';

const INK = '#1F2A44';

/**
 * Pregador de roupa (desenho próprio), de pé, com a boca para baixo, para
 * "prender" no cartão. Pode levar uma letra ou um número escrito.
 */
export function ClothespinSvg({ cor, label }: { cor: string; label?: string }) {
  const fill = corHex(cor);
  return (
    <svg viewBox="0 0 64 150" className="h-full w-full overflow-visible" aria-hidden="true">
      <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
        <path d="M8 6 Q8 0 14 0 L30 0 L30 146 Q22 150 18 142 Z" fill={fill} />
        <path d="M56 6 Q56 0 50 0 L34 0 L34 146 Q42 150 46 142 Z" fill={fill} />
        <rect x={20} y={70} width={24} height={16} rx={6} fill="#C9CED6" />
        <path d="M24 70 L24 86 M32 70 L32 86 M40 70 L40 86" strokeWidth={2.5} />
      </g>
      {label && (
        <>
          <rect x={10} y={14} width={44} height={44} rx={12} fill="#fff" stroke={INK} strokeWidth={3} />
          <text
            x={32}
            y={46}
            textAnchor="middle"
            fontSize={label.length > 1 ? 24 : 32}
            fontWeight={700}
            fontFamily="Fredoka, sans-serif"
            fill={INK}
          >
            {label}
          </text>
        </>
      )}
    </svg>
  );
}
