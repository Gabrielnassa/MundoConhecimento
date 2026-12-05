/**
 * Fundos das páginas do livrinho (desenho próprio, cores calmas, sem texto).
 * A metade de baixo fica livre e lisa para as figuras se destacarem.
 */
import type { SCENE_BACKGROUNDS } from '@/content/schema';

export type SceneKind = (typeof SCENE_BACKGROUNDS)[number];

const INK = '#1F2A44';

export function SceneBackground({ kind }: { kind: SceneKind }) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {kind === 'campo' && (
        <>
          <rect width="400" height="300" fill="#dceefb" />
          <circle cx="340" cy="56" r="30" fill="#ffd23f" stroke={INK} strokeWidth={3} />
          <path d="M0 150 Q100 110 200 140 Q300 168 400 130 L400 300 L0 300 Z" fill="#a8dba8" />
          <path d="M0 190 Q140 160 260 186 Q340 204 400 180 L400 300 L0 300 Z" fill="#cdeccd" />
          <path d="M40 120 L40 92 L70 72 L100 92 L100 120 Z" fill="#f4a261" stroke={INK} strokeWidth={3} />
        </>
      )}
      {kind === 'casa' && (
        <>
          <rect width="400" height="300" fill="#fde3ee" />
          <rect y="180" width="400" height="120" fill="#e9d5c0" />
          <rect x="250" y="40" width="110" height="90" rx="6" fill="#dceefb" stroke={INK} strokeWidth={4} />
          <path d="M305 40 L305 130 M250 85 L360 85" stroke={INK} strokeWidth={3} />
          <rect x="40" y="50" width="70" height="50" rx="4" fill="#fff3c4" stroke={INK} strokeWidth={3} />
        </>
      )}
      {kind === 'mar' && (
        <>
          <rect width="400" height="300" fill="#dceefb" />
          <circle cx="60" cy="50" r="26" fill="#ffd23f" stroke={INK} strokeWidth={3} />
          <path d="M0 120 Q50 108 100 120 T200 120 T300 120 T400 120 L400 230 L0 230 Z" fill="#7fb8e8" />
          <path d="M0 220 Q120 200 240 222 Q330 238 400 216 L400 300 L0 300 Z" fill="#f6dfb4" />
        </>
      )}
      {kind === 'parque' && (
        <>
          <rect width="400" height="300" fill="#dceefb" />
          <rect y="160" width="400" height="140" fill="#bfe5bf" />
          <path d="M150 300 Q190 220 210 160 L240 160 Q230 220 250 300 Z" fill="#efe2c8" />
          <rect x="320" y="90" width="18" height="80" fill="#8d5524" stroke={INK} strokeWidth={3} />
          <circle cx="329" cy="76" r="40" fill="#6cbf6c" stroke={INK} strokeWidth={3} />
        </>
      )}
      {kind === 'cozinha' && (
        <>
          <rect width="400" height="300" fill="#fff8ec" />
          <path
            d="M0 40 L400 40 M0 80 L400 80 M0 120 L400 120 M80 0 L80 160 M160 0 L160 160 M240 0 L240 160 M320 0 L320 160"
            stroke="#e4e1da"
            strokeWidth={3}
          />
          <rect y="160" width="400" height="140" fill="#ffe6cc" />
          <rect y="150" width="400" height="16" fill="#e3b98f" stroke={INK} strokeWidth={3} />
        </>
      )}
      {kind === 'quarto' && (
        <>
          <rect width="400" height="300" fill="#e9e4fb" />
          <rect y="190" width="400" height="110" fill="#d9c7b0" />
          <rect x="270" y="120" width="120" height="70" rx="10" fill="#fff" stroke={INK} strokeWidth={3} />
          <rect x="280" y="104" width="40" height="22" rx="8" fill="#dceefb" stroke={INK} strokeWidth={3} />
          <rect x="40" y="36" width="90" height="70" rx="6" fill="#1f2a44" stroke={INK} strokeWidth={4} />
          <circle cx="100" cy="60" r="14" fill="#fff1bf" />
          <circle cx="60" cy="56" r="3" fill="#fff1bf" />
          <circle cx="76" cy="86" r="2.5" fill="#fff1bf" />
        </>
      )}
    </svg>
  );
}
