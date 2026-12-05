import type { BodyView } from '@/content/schema';

const PELE = '#e9b48c';
const CONTORNO = 'var(--color-tinta)';
const CABELO = '#5b3a29';

/**
 * Criança desenhada para o esquema corporal (desenho próprio, sem texto).
 * "rosto": rosto grande, de frente. "corpo": corpo inteiro com os braços
 * para cima ("Eba!"), para mãos, braços e cabeça ficarem bem separados.
 * As áreas de toque ficam em src/activities/bodyParts.ts (mesmo viewBox).
 */
export function BodyFigure({ view }: { view: BodyView }) {
  return view === 'rosto' ? <Rosto /> : <Corpo />;
}

function Rosto() {
  return (
    <svg viewBox="0 0 400 440" className="h-full w-full" aria-hidden="true">
      <g stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        {/* pescoço e blusa */}
        <path d="M160 380 L160 410 Q200 425 240 410 L240 380 Z" fill={PELE} />
        <path d="M70 440 Q80 400 160 404 Q200 420 240 404 Q320 400 330 440 Z" fill="#dceefb" />
        {/* orelhas */}
        <ellipse cx={70} cy={235} rx={26} ry={40} fill={PELE} />
        <ellipse cx={330} cy={235} rx={26} ry={40} fill={PELE} />
        {/* cabeça */}
        <ellipse cx={200} cy={240} rx={130} ry={155} fill={PELE} />
        {/* cabelo volumoso (ocupa a faixa de cima, área de toque do cabelo) */}
        <path
          d="M64 210 Q34 96 104 52 Q148 10 200 14 Q252 10 296 52 Q366 96 336 210 Q328 146 292 126 Q248 134 200 110 Q152 134 108 126 Q72 146 64 210 Z"
          fill={CABELO}
        />
        {/* olhos */}
        <ellipse cx={148} cy={152} rx={30} ry={24} fill="#fff" />
        <ellipse cx={252} cy={152} rx={30} ry={24} fill="#fff" />
        <circle cx={152} cy={154} r={13} fill={CONTORNO} stroke="none" />
        <circle cx={256} cy={154} r={13} fill={CONTORNO} stroke="none" />
        <circle cx={157} cy={149} r={4} fill="#fff" stroke="none" />
        <circle cx={261} cy={149} r={4} fill="#fff" stroke="none" />
        {/* nariz */}
        <path d="M200 205 Q178 248 196 252 Q208 254 220 246" fill="none" />
        {/* bochechas */}
        <circle cx={118} cy={262} r={20} fill="#f6a5b8" stroke="none" opacity={0.7} />
        <circle cx={282} cy={262} r={20} fill="#f6a5b8" stroke="none" opacity={0.7} />
        {/* boca */}
        <path d="M140 300 Q200 352 260 300 Q200 322 140 300 Z" fill="#c2415d" />
      </g>
    </svg>
  );
}

function Corpo() {
  return (
    <svg viewBox="0 0 300 400" className="h-full w-full" aria-hidden="true">
      <g stroke={CONTORNO} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
        {/* braços em L (ombro → cotovelo → mão para cima) */}
        <path d="M110 132 L56 128 L44 58" fill="none" stroke={CONTORNO} strokeWidth={26} />
        <path d="M110 132 L56 128 L44 58" fill="none" stroke={PELE} strokeWidth={16} />
        <path d="M190 132 L244 128 L256 58" fill="none" stroke={CONTORNO} strokeWidth={26} />
        <path d="M190 132 L244 128 L256 58" fill="none" stroke={PELE} strokeWidth={16} />
        {/* mãos */}
        <circle cx={42} cy={40} r={22} fill={PELE} />
        <circle cx={258} cy={40} r={22} fill={PELE} />
        {/* pernas */}
        <path d="M128 250 L120 344" fill="none" stroke={CONTORNO} strokeWidth={30} />
        <path d="M128 250 L120 344" fill="none" stroke={PELE} strokeWidth={20} />
        <path d="M172 250 L180 344" fill="none" stroke={CONTORNO} strokeWidth={30} />
        <path d="M172 250 L180 344" fill="none" stroke={PELE} strokeWidth={20} />
        {/* pés (tênis) */}
        <ellipse cx={108} cy={362} rx={34} ry={17} fill="#5a44c2" />
        <ellipse cx={192} cy={362} rx={34} ry={17} fill="#5a44c2" />
        {/* bermuda */}
        <path d="M104 222 L196 222 L200 272 L156 272 L150 250 L144 272 L100 272 Z" fill="#ffe6cc" />
        {/* camiseta (barriga) */}
        <rect x={102} y={112} width={96} height={118} rx={26} fill="#dceefb" />
        <circle cx={150} cy={196} r={4} fill={CONTORNO} stroke="none" />
        {/* pescoço e cabeça */}
        <rect x={138} y={96} width={24} height={20} fill={PELE} />
        <circle cx={150} cy={58} r={44} fill={PELE} />
        <path d="M108 52 Q110 10 150 12 Q192 10 192 52 Q182 30 150 34 Q118 30 108 52 Z" fill={CABELO} />
        <circle cx={135} cy={60} r={5} fill={CONTORNO} stroke="none" />
        <circle cx={165} cy={60} r={5} fill={CONTORNO} stroke="none" />
        <path d="M134 78 Q150 92 166 78" fill="none" />
      </g>
    </svg>
  );
}
