import type { MouthMove } from '@/content/schema';

const INK = '#1F2A44';
const PELE = '#F6C9A0';
const BOCA = '#7A2E2E';
const LINGUA = '#F07C8A';
const LABIO = '#E35D6A';

export type MouthPose = MouthMove | 'neutro';

/**
 * Rosto de criança mostrando o movimento da boca (Boca esperta).
 * `lado` alterna a língua para a esquerda/direita em "língua para os lados".
 */
export function MouthFace({ pose, lado = 'esquerda' }: { pose: MouthPose; lado?: 'esquerda' | 'direita' }) {
  const bochecha = pose === 'bochecha';
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" aria-hidden="true">
      {/* orelhas */}
      <circle cx="24" cy="108" r="14" fill={PELE} stroke={INK} strokeWidth={4} />
      <circle cx="176" cy="108" r="14" fill={PELE} stroke={INK} strokeWidth={4} />
      {/* bochechas cheias de ar (atrás do rosto, saltando para fora) */}
      {bochecha && (
        <>
          <ellipse cx="44" cy="136" rx="26" ry="28" fill={PELE} stroke={INK} strokeWidth={4} />
          <ellipse cx="156" cy="136" rx="26" ry="28" fill={PELE} stroke={INK} strokeWidth={4} />
        </>
      )}
      <circle cx="100" cy="106" r="76" fill={PELE} stroke={INK} strokeWidth={4} />
      {/* cabelo */}
      <path
        d="M30 92 Q28 26 100 24 Q172 26 170 92 Q150 58 112 54 Q120 66 104 70 Q92 52 66 64 Q44 72 30 92 Z"
        fill="#6B3E26"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* olhos e sobrancelhas */}
      <path
        d="M60 78 Q72 70 84 78 M116 78 Q128 70 140 78"
        stroke={INK}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="72" cy="96" r="9" fill={INK} />
      <circle cx="128" cy="96" r="9" fill={INK} />
      <circle cx="75" cy="93" r="3" fill="#fff" />
      <circle cx="131" cy="93" r="3" fill="#fff" />
      <circle cx={bochecha ? 50 : 58} cy="128" r={bochecha ? 13 : 10} fill="#F59BA0" opacity={0.8} />
      <circle cx={bochecha ? 150 : 142} cy="128" r={bochecha ? 13 : 10} fill="#F59BA0" opacity={0.8} />
      <Boca pose={pose} lado={lado} />
    </svg>
  );
}

function Boca({ pose, lado }: { pose: MouthPose; lado: 'esquerda' | 'direita' }) {
  const s = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const };
  switch (pose) {
    // Bico e sorriso: alterna no ritmo do rosto (lado esquerda = bico).
    case 'bico-sorriso':
      return <Boca pose={lado === 'esquerda' ? 'beijo' : 'sorriso'} lado={lado} />;
    case 'beijo':
      return (
        <g data-pose="beijo">
          <ellipse cx="100" cy="146" rx="11" ry="13" fill={LABIO} {...s} />
          <path d="M94 146 L106 146" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <path
            d="M146 128 C146 120 158 120 158 128 C158 120 170 120 170 128 C170 138 158 144 158 148 C158 144 146 138 146 128 Z"
            fill="#E5484D"
            {...s}
            strokeWidth={3}
          />
        </g>
      );
    case 'sorriso':
      return (
        <g data-pose="sorriso">
          <path d="M66 132 Q100 178 134 132 Z" fill={BOCA} {...s} />
          <path d="M72 134 Q100 146 128 134 L126 140 Q100 152 74 140 Z" fill="#fff" />
        </g>
      );
    case 'lingua-fora':
      return (
        <g data-pose="lingua-fora">
          <ellipse cx="100" cy="146" rx="22" ry="14" fill={BOCA} {...s} />
          <path d="M86 146 Q84 182 100 182 Q116 182 114 146 Z" fill={LINGUA} {...s} />
          <path d="M100 152 L100 172" stroke="#C9566A" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case 'lingua-cima':
      return (
        <g data-pose="lingua-cima">
          <ellipse cx="100" cy="148" rx="22" ry="20" fill={BOCA} {...s} />
          <path d="M84 164 Q86 132 100 128 Q114 132 116 164 Z" fill={LINGUA} {...s} />
        </g>
      );
    case 'lingua-lados': {
      const d =
        lado === 'esquerda'
          ? 'M84 146 Q62 140 54 152 Q60 164 84 152 Z'
          : 'M116 146 Q138 140 146 152 Q140 164 116 152 Z';
      return (
        <g data-pose="lingua-lados">
          <ellipse cx="100" cy="148" rx="22" ry="11" fill={BOCA} {...s} />
          <path d={d} fill={LINGUA} {...s} />
        </g>
      );
    }
    case 'bochecha':
      return (
        <g data-pose="bochecha">
          <path
            d="M88 146 Q100 140 112 146"
            stroke={LABIO}
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
    case 'estalo':
      return (
        <g data-pose="estalo">
          <ellipse cx="100" cy="148" rx="20" ry="18" fill={BOCA} {...s} />
          <path d="M86 162 Q88 134 100 130 Q112 134 114 162 Z" fill={LINGUA} {...s} />
          <text x="188" y="160" fontSize="24" fontWeight={700} fill={INK} fontFamily="Fredoka, sans-serif">
            cloc!
          </text>
        </g>
      );
    case 'boca-aberta':
      return (
        <g data-pose="boca-aberta">
          <ellipse cx="100" cy="150" rx="20" ry="28" fill={BOCA} {...s} />
          <path d="M86 168 Q100 156 114 168 Q108 176 100 176 Q92 176 86 168 Z" fill={LINGUA} />
        </g>
      );
    default:
      return (
        <path
          data-pose="neutro"
          d="M80 140 Q100 156 120 140"
          stroke={INK}
          strokeWidth={4.5}
          fill="none"
          strokeLinecap="round"
        />
      );
  }
}
