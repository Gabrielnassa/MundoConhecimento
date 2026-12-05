/**
 * Ícones próprios das fases (desenho próprio, traço grosso como o resto).
 *   icon:memoria     → duas cartas: uma virada (estrela) e uma aberta (maçã)
 *   icon:pregadores  → pregador preso num cartão de cor
 */
import { ClothespinSvg } from './Clothespin';

const INK = '#1F2A44';

function Memoria() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
      <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
        <rect x={8} y={22} width={54} height={74} rx={12} fill="#E9E4FB" transform="rotate(-10 35 59)" />
        <rect x={58} y={22} width={54} height={74} rx={12} fill="#FFFFFF" transform="rotate(8 85 59)" />
      </g>
      <path
        d="M35 44 L40 55 L52 55 L42 62 L46 74 L35 66 L24 74 L28 62 L18 55 L30 55 Z"
        fill="#F2B705"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
        transform="rotate(-10 35 59)"
      />
      <g transform="rotate(8 85 59)" stroke={INK} strokeWidth={3.5} strokeLinejoin="round">
        <circle cx={85} cy={64} r={15} fill="#E0352B" />
        <path d="M85 49 Q86 42 92 39" fill="none" strokeLinecap="round" />
        <path d="M87 46 Q96 40 99 47 Q92 51 87 46 Z" fill="#2E9D4A" />
      </g>
    </svg>
  );
}

function Pregadores() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
      <rect x={14} y={44} width={92} height={70} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      <circle cx={60} cy={86} r={17} fill="#1E6FD9" stroke={INK} strokeWidth={4} />
      <svg x={49} y={6} width={22} height={52} viewBox="0 0 64 150" overflow="visible">
        <ClothespinSvg cor="azul" />
      </svg>
    </svg>
  );
}

export function IconSvg({ nome }: { nome: string }) {
  if (nome === 'memoria') return <Memoria />;
  if (nome === 'pregadores') return <Pregadores />;
  return null;
}
