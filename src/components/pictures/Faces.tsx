/**
 * Rostos ilustrados para a atividade de emoções.
 * Expressões exageradas e simples (sobrancelha + olhos + boca), sem detalhes
 * que distraiam. Mesma cor de pele para todas: só a expressão muda.
 */
const INK = '#1F2A44';

export function FaceSvg({ emocao }: { emocao: string }) {
  const eyes = (() => {
    switch (emocao) {
      case 'surpreso':
      case 'medo':
        return (
          <>
            <circle cx="35" cy="44" r="8" fill="#fff" stroke={INK} strokeWidth={3} />
            <circle cx="65" cy="44" r="8" fill="#fff" stroke={INK} strokeWidth={3} />
            <circle cx="35" cy="45" r="3.5" fill={INK} />
            <circle cx="65" cy="45" r="3.5" fill={INK} />
          </>
        );
      case 'calmo':
        return (
          <>
            <path d="M28 46 Q35 51 42 46" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M58 46 Q65 51 72 46" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          </>
        );
      case 'feliz':
        return (
          <>
            <path d="M28 46 Q35 38 42 46" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M58 46 Q65 38 72 46" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          </>
        );
      default:
        return (
          <>
            <circle cx="35" cy="45" r="5" fill={INK} />
            <circle cx="65" cy="45" r="5" fill={INK} />
          </>
        );
    }
  })();

  const brows = (() => {
    switch (emocao) {
      case 'bravo':
        return (
          <>
            <path d="M24 30 L44 38" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <path d="M76 30 L56 38" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </>
        );
      case 'triste':
      case 'medo':
        return (
          <>
            <path d="M26 36 L44 29" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <path d="M74 36 L56 29" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </>
        );
      case 'surpreso':
        return (
          <>
            <path d="M26 28 Q35 20 44 28" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M56 28 Q65 20 74 28" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          </>
        );
      default:
        return null;
    }
  })();

  const mouth = (() => {
    switch (emocao) {
      case 'feliz':
        return (
          <path
            d="M30 62 Q50 84 70 62 Z"
            fill="#7A2E2E"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        );
      case 'triste':
        return (
          <path d="M33 74 Q50 60 67 74" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        );
      case 'bravo':
        return (
          <path d="M34 72 Q50 64 66 72" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        );
      case 'surpreso':
        return <ellipse cx="50" cy="70" rx="9" ry="11" fill="#7A2E2E" stroke={INK} strokeWidth={4} />;
      case 'medo':
        return (
          <path
            d="M32 72 Q37 66 42 72 Q47 78 52 72 Q57 66 62 72 Q65 76 68 72"
            stroke={INK}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
        );
      case 'calmo':
        return (
          <path d="M38 66 Q50 74 62 66" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        );
      default:
        return <path d="M36 68 L64 68" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
    }
  })();

  const pele = emocao === 'bravo' ? '#FFC27A' : '#FFD98A';

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <circle cx="50" cy="52" r="42" fill={pele} stroke={INK} strokeWidth={4} />
      {emocao === 'feliz' && (
        <>
          <circle cx="24" cy="60" r="6" fill="#F59BA0" opacity={0.7} />
          <circle cx="76" cy="60" r="6" fill="#F59BA0" opacity={0.7} />
        </>
      )}
      {brows}
      {eyes}
      {emocao === 'triste' && (
        <path d="M68 52 Q64 60 68 64 Q72 60 68 52 Z" fill="#4FA3E0" stroke={INK} strokeWidth={1.5} />
      )}
      {mouth}
    </svg>
  );
}
