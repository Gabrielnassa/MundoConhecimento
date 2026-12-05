import type { Roupa } from '@/content/roupas';

const PELE = '#e9b48c';
const INK = '#1F2A44';
const CABELO = '#5b3a29';

/**
 * Criança para vestir (desenho próprio): de frente, braços para baixo, com
 * roupa de baixo branca. Cada peça vestida é desenhada por cima, na ordem em
 * que se usa (meia por baixo da calça; sapato por cima).
 */
export function DressFigure({ vestidas }: { vestidas: readonly Roupa[] }) {
  const tem = (r: Roupa) => vestidas.includes(r);
  return (
    <svg viewBox="0 0 300 440" className="h-full w-full" aria-hidden="true">
      <g stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
        {/* braços para baixo */}
        <path d="M112 142 L86 250" fill="none" stroke={INK} strokeWidth={28} />
        <path d="M112 142 L86 250" fill="none" stroke={PELE} strokeWidth={18} />
        <path d="M188 142 L214 250" fill="none" stroke={INK} strokeWidth={28} />
        <path d="M188 142 L214 250" fill="none" stroke={PELE} strokeWidth={18} />
        <circle cx={84} cy={262} r={17} fill={PELE} />
        <circle cx={216} cy={262} r={17} fill={PELE} />
        {/* pernas e pés */}
        <path d="M130 262 L126 384" fill="none" stroke={INK} strokeWidth={30} />
        <path d="M130 262 L126 384" fill="none" stroke={PELE} strokeWidth={20} />
        <path d="M170 262 L174 384" fill="none" stroke={INK} strokeWidth={30} />
        <path d="M170 262 L174 384" fill="none" stroke={PELE} strokeWidth={20} />
        <ellipse cx={118} cy={398} rx={24} ry={12} fill={PELE} />
        <ellipse cx={182} cy={398} rx={24} ry={12} fill={PELE} />
        {/* roupa de baixo */}
        <rect x={108} y={126} width={84} height={126} rx={24} fill="#fff" />
        <path d="M110 236 L190 236 L192 272 L156 272 L150 262 L144 272 L108 272 Z" fill="#fff" />
        {/* pescoço e cabeça */}
        <rect x={138} y={108} width={24} height={22} fill={PELE} />
        <circle cx={150} cy={68} r={46} fill={PELE} />
        <path d="M106 62 Q108 16 150 18 Q194 16 194 62 Q184 38 150 42 Q116 38 106 62 Z" fill={CABELO} />
        <circle cx={134} cy={70} r={5} fill={INK} stroke="none" />
        <circle cx={166} cy={70} r={5} fill={INK} stroke="none" />
        <path d="M134 90 Q150 104 166 90" fill="none" />

        {tem('meia') && (
          <>
            <path d="M112 362 L140 362 L140 404 L96 404 Q94 392 112 390 Z" fill="#fff" />
            <path d="M160 362 L188 362 L188 390 Q206 392 204 404 L160 404 Z" fill="#fff" />
            <path d="M112 372 L140 372 M160 372 L188 372" stroke="#e0352b" strokeWidth={4} />
          </>
        )}
        {tem('calca') && (
          <path d="M106 234 L194 234 L198 392 L158 392 L150 282 L142 392 L102 392 Z" fill="#3d6fb6" />
        )}
        {tem('bermuda') && (
          <path d="M106 234 L194 234 L200 314 L156 314 L150 282 L144 314 L100 314 Z" fill="#ffb877" />
        )}
        {tem('vestido') && <path d="M114 124 L186 124 L218 320 L82 320 Z" fill="#ec6fa8" />}
        {tem('sapato') && (
          <>
            <path d="M88 408 Q88 384 116 384 L142 384 L146 408 Z" fill="#5a44c2" />
            <path d="M212 408 Q212 384 184 384 L158 384 L154 408 Z" fill="#5a44c2" />
            <path d="M86 412 L148 412 M152 412 L214 412" strokeWidth={6} />
          </>
        )}
        {tem('camiseta') && (
          <>
            <path
              d="M104 124 L196 124 L222 168 L200 180 L194 166 L194 252 L106 252 L106 166 L100 180 L78 168 Z"
              fill="#7fb8e8"
            />
            <path d="M132 124 Q150 140 168 124" fill="none" />
          </>
        )}
        {tem('casaco') && (
          <>
            <path
              d="M102 120 L198 120 L230 252 L204 258 L196 200 L196 262 L104 262 L104 200 L96 258 L70 252 Z"
              fill="#2e9d4a"
            />
            <path d="M150 124 L150 262" strokeWidth={4} />
            <circle cx={150} cy={160} r={4} fill={INK} stroke="none" />
            <circle cx={150} cy={200} r={4} fill={INK} stroke="none" />
          </>
        )}
        {tem('bone') && (
          <>
            <path d="M104 52 Q106 10 150 12 Q196 10 196 52 Z" fill="#e0352b" />
            <path d="M150 52 L212 52 Q218 62 206 64 L150 62 Z" fill="#e0352b" />
          </>
        )}
      </g>
    </svg>
  );
}
