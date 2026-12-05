/**
 * O que esconde o objeto no esconde-esconde (desenho próprio, sem texto).
 * Todos com contorno escuro e cor forte, para se destacarem da mesa.
 */
const INK = '#1F2A44';

export type CoverKind = 'copo' | 'caixa' | 'balde';

export function CoverSvg({ kind, cor }: { kind: CoverKind; cor: string }) {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible" aria-hidden="true">
      <g stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
        {kind === 'copo' && (
          <>
            {/* copo de boca para baixo */}
            <path d="M34 10 L86 10 L108 112 L12 112 Z" fill={cor} />
            <rect x={28} y={4} width={64} height={12} rx={6} fill={cor} />
            <path d="M40 30 L30 96" stroke="#fff" strokeOpacity={0.6} strokeWidth={6} />
          </>
        )}
        {kind === 'caixa' && (
          <>
            <rect x={10} y={30} width={100} height={84} rx={8} fill={cor} />
            <rect x={4} y={18} width={112} height={22} rx={6} fill={cor} />
            <path d="M60 18 L60 114" stroke={INK} strokeWidth={4} strokeOpacity={0.5} />
          </>
        )}
        {kind === 'balde' && (
          <>
            {/* balde de boca para baixo, com alça */}
            <path d="M30 26 Q60 -10 90 26" fill="none" />
            <path d="M24 22 L96 22 L110 112 L10 112 Z" fill={cor} />
            <rect x={18} y={16} width={84} height={12} rx={6} fill={cor} />
          </>
        )}
      </g>
    </svg>
  );
}
