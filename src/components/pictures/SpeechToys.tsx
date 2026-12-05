import { useEffect, useRef } from 'react';
import type { BlowToy, SoundToy } from '@/content/schema';

const INK = '#1F2A44';
const s = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const };

type ToyProps = {
  /** Quanto já foi feito, de 0 a 1 (nunca volta para trás). */
  progress: number;
  /** Força do som/sopro agora, de 0 a 1. */
  level: number;
  done: boolean;
  /** Sem animações contínuas (configuração "Animações reduzidas"). */
  reduce?: boolean;
};

/** Brinquedos do sopro: vela, barco, bolhas, catavento e pena. */
export function BlowToySvg({ toy, ...p }: ToyProps & { toy: BlowToy }) {
  return (
    <svg viewBox="0 0 300 200" className="h-full w-full overflow-visible" aria-hidden="true" data-toy={toy}>
      {toy === 'vela' && <Vela {...p} />}
      {toy === 'barco' && <Barco {...p} />}
      {toy === 'bolhas' && <Bolhas {...p} />}
      {toy === 'catavento' && <Catavento {...p} />}
      {toy === 'pena' && <Pena {...p} />}
    </svg>
  );
}

/** Brinquedos do som comprido: balão que enche, carro que anda, foguete que sobe. */
export function SoundToySvg({ toy, ...p }: ToyProps & { toy: SoundToy }) {
  return (
    <svg viewBox="0 0 300 200" className="h-full w-full overflow-visible" aria-hidden="true" data-toy={toy}>
      {toy === 'balao' && <Balao {...p} />}
      {toy === 'carro' && <Carro {...p} />}
      {toy === 'foguete' && <Foguete {...p} />}
    </svg>
  );
}

function Vela({ progress, level, done }: ToyProps) {
  const k = 1 - progress * 0.6;
  return (
    <g>
      <ellipse cx="150" cy="186" rx="74" ry="11" fill="#DCEEFB" {...s} />
      <rect x="130" y="96" width="40" height="88" rx="6" fill="#FDE3EE" {...s} />
      <path d="M132 124 L168 112 M132 150 L168 138 M132 176 L168 164" stroke="#EC6FA8" strokeWidth={6} />
      <path d="M150 96 L150 84" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      {done ? (
        <path
          className="fumaca"
          d="M150 80 Q140 66 150 54 Q160 42 150 30 M158 76 Q168 62 160 50"
          stroke="#9AA0A6"
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <g
          data-chama
          transform={`translate(150 86) skewX(${-level * 30}) scale(${k}) translate(-150 -86)`}
          style={{ transition: 'transform 120ms linear' }}
        >
          <path
            d="M150 24 Q176 58 163 78 Q150 92 137 78 Q124 58 150 24 Z"
            fill="#FFB703"
            {...s}
            strokeWidth={3}
          />
          <path d="M150 50 Q162 66 156 78 Q150 84 144 78 Q138 66 150 50 Z" fill="#FB8500" />
        </g>
      )}
    </g>
  );
}

function Barco({ progress, level, done }: ToyProps) {
  const x = 16 + progress * 206;
  return (
    <g>
      {/* ilha com bandeira: onde o barco chega */}
      <ellipse cx="282" cy="152" rx="30" ry="12" fill="#F4D58D" {...s} />
      <path d="M282 150 L282 98" stroke={INK} strokeWidth={4} />
      <path d="M282 100 L306 108 L282 116 Z" fill="#2E9D4A" {...s} strokeWidth={3} />
      <path
        d="M0 150 Q25 140 50 150 T100 150 T150 150 T200 150 T250 150 T300 150 L300 200 L0 200 Z"
        fill="#7CC4F2"
        {...s}
      />
      <g
        transform={`translate(${x} ${done ? 112 : 114}) rotate(${level * 6})`}
        style={{ transition: 'transform 160ms linear' }}
      >
        <path d="M0 26 L64 26 L54 44 L10 44 Z" fill="#A0522D" {...s} />
        <path d="M32 26 L32 -26" stroke={INK} strokeWidth={4} />
        <path d="M34 -22 L34 20 L62 20 Z" fill="#fff" {...s} strokeWidth={3} />
      </g>
    </g>
  );
}

const BOLHAS: [number, number, number][] = [
  [96, 112, 14],
  [124, 72, 19],
  [156, 120, 12],
  [176, 56, 21],
  [206, 102, 15],
  [226, 44, 13],
  [246, 118, 17],
  [266, 74, 12],
  [140, 30, 16],
];

function Bolhas({ progress, level }: ToyProps) {
  const n = Math.round(progress * BOLHAS.length);
  return (
    <g>
      <path d="M52 140 L40 194" stroke="#8D5524" strokeWidth={7} strokeLinecap="round" />
      <circle cx="54" cy="120" r="20" fill="none" stroke="#EC6FA8" strokeWidth={7} />
      {level > 0.05 && (
        <circle
          cx={54 + level * 16}
          cy="120"
          r={14 + level * 12}
          fill="rgba(124,196,242,0.25)"
          stroke="#1F6FB2"
          strokeWidth={3}
        />
      )}
      {BOLHAS.slice(0, n).map(([x, y, r]) => (
        <g key={`${x}-${y}`} data-bolha>
          <circle cx={x} cy={y} r={r} fill="rgba(124,196,242,0.25)" stroke="#1F6FB2" strokeWidth={3} />
          <path
            d={`M${x - r * 0.5} ${y - r * 0.2} Q${x - r * 0.4} ${y - r * 0.6} ${x} ${y - r * 0.6}`}
            stroke="#fff"
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  );
}

const PAS = ['#E0352B', '#1E6FD9', '#F7C600', '#2E9D4A'];

function Catavento({ level, done, reduce }: ToyProps) {
  const g = useRef<SVGGElement>(null);
  const vel = useRef(0);
  useEffect(() => {
    vel.current = done ? 18 : level * 22;
  }, [level, done]);
  useEffect(() => {
    if (reduce) return;
    let angle = 0;
    let raf = 0;
    const tick = () => {
      angle = (angle + vel.current) % 360;
      g.current?.setAttribute('transform', `rotate(${angle} 150 92)`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);
  return (
    <g>
      <path d="M150 96 L150 196" stroke="#8D5524" strokeWidth={8} strokeLinecap="round" />
      <g ref={g}>
        {PAS.map((c, k) => (
          <path
            key={c}
            d="M150 92 L150 28 Q186 44 150 92 Z"
            fill={c}
            {...s}
            strokeWidth={3}
            transform={`rotate(${k * 90} 150 92)`}
          />
        ))}
      </g>
      <circle cx="150" cy="92" r="8" fill="#fff" {...s} strokeWidth={3} />
    </g>
  );
}

function Pena({ progress, level }: ToyProps) {
  const y = 150 - progress * 118;
  return (
    <g>
      <path
        d="M110 190 Q150 178 190 190"
        stroke="#C9B8FF"
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <g
        transform={`translate(150 ${y}) rotate(${-25 + level * 30})`}
        style={{ transition: 'transform 160ms linear' }}
      >
        <path d="M0 -42 Q22 -10 4 40 L-4 40 Q-22 -10 0 -42 Z" fill="#C9B8FF" {...s} strokeWidth={3} />
        <path d="M0 -36 L0 52" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <path d="M0 -10 L12 -20 M0 6 L14 -4 M0 -10 L-12 -20 M0 6 L-14 -4" stroke={INK} strokeWidth={2} />
      </g>
    </g>
  );
}

function Balao({ progress, done }: ToyProps) {
  const k = 0.35 + 0.65 * progress;
  return (
    <g>
      {/* tamanho que o balão vai chegar (pontilhado) */}
      <ellipse
        cx="150"
        cy="80"
        rx="52"
        ry="64"
        fill="none"
        stroke={INK}
        strokeOpacity={0.3}
        strokeWidth={3}
        strokeDasharray="8 8"
      />
      <g transform={`translate(0 ${done ? -40 : 0})`} style={{ transition: 'transform 600ms ease-out' }}>
        <path d={`M150 ${190 - 44 * k} Q140 176 150 200`} stroke={INK} strokeWidth={3} fill="none" />
        <g
          transform={`translate(150 190) scale(${k}) translate(-150 -190)`}
          style={{ transition: 'transform 140ms linear' }}
          data-balao={progress.toFixed(2)}
        >
          <ellipse cx="150" cy="80" rx="52" ry="64" fill="#E5484D" {...s} />
          <path d="M144 146 L156 146 L150 138 Z" fill="#E5484D" {...s} strokeWidth={3} />
          <ellipse cx="130" cy="56" rx="10" ry="16" fill="#fff" opacity={0.6} />
        </g>
      </g>
    </g>
  );
}

function Carro({ progress, level }: ToyProps) {
  const x = 10 + progress * 214;
  return (
    <g>
      <path d="M276 160 L276 92" stroke={INK} strokeWidth={4} />
      <path d="M276 94 L300 94 L300 116 L276 116 Z" fill="#fff" {...s} strokeWidth={3} />
      <path
        d="M276 94 h8 v7 h-8 Z M292 94 h8 v7 h-8 Z M284 101 h8 v8 h-8 Z M276 109 h8 v7 h-8 Z M292 109 h8 v7 h-8 Z"
        fill={INK}
      />
      <rect x="0" y="160" width="300" height="34" fill="#9AA0A6" {...s} />
      <path d="M10 177 L290 177" stroke="#fff" strokeWidth={4} strokeDasharray="18 14" />
      <g transform={`translate(${x} ${118 - level * 3})`} style={{ transition: 'transform 140ms linear' }}>
        <path d="M14 18 L22 2 L50 2 L60 18 Z" fill="#DCEEFB" {...s} strokeWidth={3} />
        <rect x="0" y="16" width="72" height="22" rx="8" fill="#1E6FD9" {...s} />
        <circle cx="18" cy="40" r="9" fill={INK} />
        <circle cx="56" cy="40" r="9" fill={INK} />
        <circle cx="18" cy="40" r="3" fill="#fff" />
        <circle cx="56" cy="40" r="3" fill="#fff" />
      </g>
    </g>
  );
}

function Foguete({ progress, level, done }: ToyProps) {
  const y = 128 - progress * 104;
  return (
    <g>
      <path
        d="M150 4 L156 18 L170 18 L159 27 L163 41 L150 33 L137 41 L141 27 L130 18 L144 18 Z"
        fill="#F7C600"
        {...s}
        strokeWidth={3}
      />
      <path d="M150 196 L150 60" stroke={INK} strokeOpacity={0.25} strokeWidth={4} strokeDasharray="6 10" />
      <g transform={`translate(150 ${y})`} style={{ transition: 'transform 140ms linear' }}>
        {(level > 0.05 || done) && <path d="M-10 52 Q0 84 10 52 Z" fill="#FB8500" {...s} strokeWidth={3} />}
        <path d="M-18 36 L-30 54 L-14 50 Z M18 36 L30 54 L14 50 Z" fill="#E0352B" {...s} strokeWidth={3} />
        <path d="M0 -20 Q20 0 18 50 L-18 50 Q-20 0 0 -20 Z" fill="#fff" {...s} />
        <circle cx="0" cy="12" r="8" fill="#7CC4F2" {...s} strokeWidth={3} />
      </g>
    </g>
  );
}
