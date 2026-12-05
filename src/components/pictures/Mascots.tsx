/**
 * Mascotes em SVG (desenho próprio, placeholder até haver ilustração final).
 *  - Leo, o leão: guia do mundo (vem do protótipo antigo).
 *  - Tuca, a tartaruga: Primeiros passos ("cada um no seu tempo").
 *  - Lila, a coruja: Letras e palavras.
 *  - Pingo, o polvo: Números (8 braços para contar!).
 *  - Nina, a gatinha: Meu dia a dia.
 *  - Bia, a abelha: Brincar e pensar (sempre zumbindo e dançando).
 *  - Biju, o papagaio: Vamos falar (papagaio repete tudo o que ouve!).
 */
export type MascotId = 'leo' | 'tuca' | 'lila' | 'pingo' | 'nina' | 'bia' | 'biju';
export type MascotMood = 'feliz' | 'hmm' | 'festa' | 'dormindo';

const INK = '#1F2A44';

function Face({
  cx,
  ey,
  dx,
  my,
  mood,
  eyeR = 9,
  semBoca = false,
}: {
  cx: number;
  ey: number;
  dx: number;
  my: number;
  mood: MascotMood;
  eyeR?: number;
  /** O bico faz o papel da boca (papagaio). */
  semBoca?: boolean;
}) {
  const eyes = (() => {
    if (mood === 'festa')
      return (
        <>
          <path
            d={`M${cx - dx - 9} ${ey + 3} Q${cx - dx} ${ey - 9} ${cx - dx + 9} ${ey + 3}`}
            stroke={INK}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M${cx + dx - 9} ${ey + 3} Q${cx + dx} ${ey - 9} ${cx + dx + 9} ${ey + 3}`}
            stroke={INK}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
        </>
      );
    if (mood === 'dormindo')
      return (
        <>
          <path
            d={`M${cx - dx - 9} ${ey} Q${cx - dx} ${ey + 8} ${cx - dx + 9} ${ey}`}
            stroke={INK}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M${cx + dx - 9} ${ey} Q${cx + dx} ${ey + 8} ${cx + dx + 9} ${ey}`}
            stroke={INK}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
        </>
      );
    const off = mood === 'hmm' ? -3 : 0;
    return (
      <>
        <circle cx={cx - dx} cy={ey} r={eyeR} fill={INK} />
        <circle cx={cx + dx} cy={ey} r={eyeR} fill={INK} />
        <circle cx={cx - dx + 3 + off} cy={ey - 3 + off} r={eyeR / 3} fill="#fff" />
        <circle cx={cx + dx + 3 + off} cy={ey - 3 + off} r={eyeR / 3} fill="#fff" />
      </>
    );
  })();
  const mouth = (() => {
    switch (mood) {
      case 'festa':
        return (
          <path
            d={`M${cx - 18} ${my - 4} Q${cx} ${my + 22} ${cx + 18} ${my - 4} Z`}
            fill="#7A2E2E"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        );
      case 'hmm':
        // "Hmm" carinhoso: meio sorriso de lado, nunca cara triste.
        return (
          <path
            d={`M${cx - 10} ${my} Q${cx + 2} ${my + 6} ${cx + 12} ${my - 3}`}
            stroke={INK}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
        );
      case 'dormindo':
        return <circle cx={cx} cy={my + 2} r={4} fill="none" stroke={INK} strokeWidth={3} />;
      default:
        return (
          <path
            d={`M${cx - 14} ${my - 2} Q${cx} ${my + 12} ${cx + 14} ${my - 2}`}
            stroke={INK}
            strokeWidth={4.5}
            fill="none"
            strokeLinecap="round"
          />
        );
    }
  })();
  return (
    <g>
      {eyes}
      {!semBoca && mouth}
      {mood === 'dormindo' && (
        <text
          x={cx + 40}
          y={ey - 30}
          fontSize={28}
          fontWeight={700}
          fill={INK}
          fontFamily="Fredoka, sans-serif"
        >
          z
        </text>
      )}
    </g>
  );
}

function Leo({ mood }: { mood: MascotMood }) {
  const juba = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return (
      <circle
        key={i}
        cx={100 + Math.cos(a) * 62}
        cy={92 + Math.sin(a) * 62}
        r={24}
        fill="#D9822B"
        stroke={INK}
        strokeWidth={4}
      />
    );
  });
  return (
    <>
      <ellipse cx="100" cy="176" rx="46" ry="20" fill="#F7C66B" stroke={INK} strokeWidth={4} />
      {juba}
      <circle cx="100" cy="92" r="62" fill="#D9822B" />
      <circle cx="58" cy="50" r="14" fill="#F7C66B" stroke={INK} strokeWidth={4} />
      <circle cx="142" cy="50" r="14" fill="#F7C66B" stroke={INK} strokeWidth={4} />
      <circle cx="100" cy="94" r="50" fill="#F7C66B" stroke={INK} strokeWidth={4} />
      <ellipse cx="100" cy="114" rx="22" ry="16" fill="#FFE3A8" />
      <path
        d="M92 104 L108 104 L100 113 Z"
        fill="#7A4A2A"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Face cx={100} ey={84} dx={20} my={122} mood={mood} />
    </>
  );
}

function Tuca({ mood }: { mood: MascotMood }) {
  return (
    <>
      <ellipse cx="52" cy="176" rx="16" ry="12" fill="#9ED79A" stroke={INK} strokeWidth={4} />
      <ellipse cx="148" cy="176" rx="16" ry="12" fill="#9ED79A" stroke={INK} strokeWidth={4} />
      <path
        d="M28 168 Q28 104 100 100 Q172 104 172 168 Z"
        fill="#4E9F6A"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M70 116 L100 106 L130 116 L130 146 L100 156 L70 146 Z"
        fill="#76C08F"
        stroke={INK}
        strokeWidth={3}
      />
      <path d="M40 150 L70 146 M130 146 L160 150 M100 156 L100 168" stroke={INK} strokeWidth={3} />
      <rect x="22" y="164" width="156" height="14" rx="7" fill="#3C7F54" stroke={INK} strokeWidth={4} />
      <circle cx="100" cy="66" r="44" fill="#9ED79A" stroke={INK} strokeWidth={4} />
      <circle cx="72" cy="80" r="7" fill="#F59BA0" opacity={0.7} />
      <circle cx="128" cy="80" r="7" fill="#F59BA0" opacity={0.7} />
      <Face cx={100} ey={60} dx={18} my={84} mood={mood} eyeR={8} />
    </>
  );
}

function Lila({ mood }: { mood: MascotMood }) {
  return (
    <>
      <path d="M56 40 L70 70 L50 66 Z" fill="#8F7BE0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path
        d="M144 40 L130 70 L150 66 Z"
        fill="#8F7BE0"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <ellipse cx="100" cy="112" rx="62" ry="74" fill="#B9A7F0" stroke={INK} strokeWidth={4} />
      <ellipse cx="100" cy="138" rx="38" ry="40" fill="#E6DEFF" />
      <path d="M40 110 Q24 140 46 168" fill="#8F7BE0" stroke={INK} strokeWidth={4} />
      <path d="M160 110 Q176 140 154 168" fill="#8F7BE0" stroke={INK} strokeWidth={4} />
      <circle cx="76" cy="84" r="24" fill="#fff" stroke={INK} strokeWidth={4} />
      <circle cx="124" cy="84" r="24" fill="#fff" stroke={INK} strokeWidth={4} />
      <path
        d="M92 100 L108 100 L100 114 Z"
        fill="#F5A623"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M84 184 L84 192 M92 184 L92 192 M108 184 L108 192 M116 184 L116 192"
        stroke="#F5A623"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <Face cx={100} ey={84} dx={24} my={128} mood={mood} eyeR={10} />
    </>
  );
}

function Pingo({ mood }: { mood: MascotMood }) {
  const bracos = Array.from({ length: 8 }, (_, i) => {
    const x = 34 + i * 19;
    const dir = i % 2 === 0 ? 1 : -1;
    return (
      <path
        key={i}
        d={`M${x} 128 Q${x - 8 * dir} 156 ${x + 4 * dir} 176 Q${x + 12 * dir} 188 ${x + 2 * dir} 192`}
        stroke="#E8833A"
        strokeWidth={14}
        fill="none"
        strokeLinecap="round"
      />
    );
  });
  return (
    <>
      {bracos}
      <path
        d="M30 132 Q30 26 100 26 Q170 26 170 132 Q100 146 30 132 Z"
        fill="#FF9F5A"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <circle cx="62" cy="60" r="8" fill="#FFC79B" />
      <circle cx="140" cy="54" r="6" fill="#FFC79B" />
      <circle cx="68" cy="104" r="8" fill="#F59BA0" opacity={0.7} />
      <circle cx="132" cy="104" r="8" fill="#F59BA0" opacity={0.7} />
      <Face cx={100} ey={84} dx={22} my={108} mood={mood} />
    </>
  );
}

function Nina({ mood }: { mood: MascotMood }) {
  return (
    <>
      <path
        d="M150 170 Q190 160 180 120"
        stroke="#9AA3B2"
        strokeWidth={12}
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="100" cy="160" rx="52" ry="34" fill="#C9CED6" stroke={INK} strokeWidth={4} />
      <path d="M44 72 L52 18 L88 46 Z" fill="#C9CED6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path
        d="M156 72 L148 18 L112 46 Z"
        fill="#C9CED6"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M54 58 L57 34 L74 48 Z" fill="#F59BA0" />
      <path d="M146 58 L143 34 L126 48 Z" fill="#F59BA0" />
      <circle cx="100" cy="88" r="56" fill="#C9CED6" stroke={INK} strokeWidth={4} />
      <path
        d="M86 40 L90 54 M100 36 L100 52 M114 40 L110 54"
        stroke="#9AA3B2"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path
        d="M94 100 L106 100 L100 107 Z"
        fill="#F59BA0"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d="M40 98 L70 104 M40 114 L70 110 M160 98 L130 104 M160 114 L130 110"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <Face cx={100} ey={82} dx={22} my={116} mood={mood} />
    </>
  );
}

/** Faixa horizontal dentro de um círculo (listras da abelha), como polígono. */
function faixa(cx: number, cy: number, r: number, y1: number, y2: number) {
  const meia = (y: number) => Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy)));
  const ys = Array.from({ length: 9 }, (_, i) => y1 + ((y2 - y1) * i) / 8);
  const esq = ys.map((y) => `${(cx - meia(y)).toFixed(1)} ${y.toFixed(1)}`);
  const dir = [...ys].reverse().map((y) => `${(cx + meia(y)).toFixed(1)} ${y.toFixed(1)}`);
  return `M${[...esq, ...dir].join(' L')} Z`;
}

function Bia({ mood }: { mood: MascotMood }) {
  return (
    <>
      {/* asas */}
      <ellipse
        cx="52"
        cy="62"
        rx="34"
        ry="24"
        fill="#DCEEFB"
        stroke={INK}
        strokeWidth={4}
        transform="rotate(-25 52 62)"
      />
      <ellipse
        cx="148"
        cy="62"
        rx="34"
        ry="24"
        fill="#DCEEFB"
        stroke={INK}
        strokeWidth={4}
        transform="rotate(25 148 62)"
      />
      {/* antenas */}
      <path
        d="M84 50 Q76 24 62 18 M116 50 Q124 24 138 18"
        stroke={INK}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="60" cy="17" r="8" fill="#5B3A29" stroke={INK} strokeWidth={3} />
      <circle cx="140" cy="17" r="8" fill="#5B3A29" stroke={INK} strokeWidth={3} />
      {/* corpo redondo com listras */}
      <circle cx="100" cy="112" r="70" fill="#FFD23F" />
      <path d={faixa(100, 112, 70, 138, 154)} fill="#5B3A29" />
      <path d={faixa(100, 112, 70, 166, 178)} fill="#5B3A29" />
      <circle cx="100" cy="112" r="70" fill="none" stroke={INK} strokeWidth={4} />
      <circle cx="64" cy="112" r="9" fill="#F59BA0" opacity={0.75} />
      <circle cx="136" cy="112" r="9" fill="#F59BA0" opacity={0.75} />
      <Face cx={100} ey={90} dx={24} my={116} mood={mood} />
    </>
  );
}

function Biju({ mood }: { mood: MascotMood }) {
  const bicoAberto = mood === 'festa';
  return (
    <>
      {/* rabo */}
      <path
        d="M88 168 L76 198 L98 186 Z"
        fill="#1F6FB2"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M104 168 L112 200 L124 182 Z"
        fill="#E5484D"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* topete */}
      <path
        d="M84 44 Q78 16 92 8 Q96 26 100 36 Q102 12 118 8 Q116 30 112 44 Z"
        fill="#E5484D"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* corpo */}
      <ellipse cx="100" cy="112" rx="60" ry="70" fill="#3DBB6B" stroke={INK} strokeWidth={4} />
      <ellipse cx="100" cy="146" rx="34" ry="32" fill="#FFE27A" />
      {/* asas */}
      <path
        d="M44 104 Q22 138 50 170 Q62 140 58 110 Z"
        fill="#2A9154"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M156 104 Q178 138 150 170 Q138 140 142 110 Z"
        fill="#2A9154"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M50 160 Q52 168 50 170 M150 160 Q148 168 150 170" stroke="#1F6FB2" strokeWidth={6} />
      {/* rosto claro em volta dos olhos */}
      <circle cx="76" cy="84" r="20" fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx="124" cy="84" r="20" fill="#fff" stroke={INK} strokeWidth={3} />
      {/* bico curvo */}
      <path
        d={
          bicoAberto
            ? 'M86 100 Q100 90 114 100 Q114 112 100 116 Q90 110 86 100 Z'
            : 'M86 100 Q100 90 114 100 Q116 118 100 126 Q92 116 86 100 Z'
        }
        fill="#F5A623"
        stroke={INK}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {bicoAberto && (
        <path
          d="M90 118 Q100 134 110 118 Z"
          fill="#E08E0B"
          stroke={INK}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
      )}
      <circle cx="60" cy="104" r="8" fill="#F59BA0" opacity={0.8} />
      <circle cx="140" cy="104" r="8" fill="#F59BA0" opacity={0.8} />
      <path
        d="M86 180 L86 190 M94 180 L94 190 M106 180 L106 190 M114 180 L114 190"
        stroke="#8D8D8D"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <Face cx={100} ey={84} dx={24} my={120} mood={mood} eyeR={9} semBoca />
    </>
  );
}

export function MascotSvg({ id, mood = 'feliz' }: { id: string; mood?: MascotMood }) {
  const body = (() => {
    switch (id as MascotId) {
      case 'tuca':
        return <Tuca mood={mood} />;
      case 'lila':
        return <Lila mood={mood} />;
      case 'pingo':
        return <Pingo mood={mood} />;
      case 'nina':
        return <Nina mood={mood} />;
      case 'bia':
        return <Bia mood={mood} />;
      case 'biju':
        return <Biju mood={mood} />;
      default:
        return <Leo mood={mood} />;
    }
  })();
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" aria-hidden="true">
      {body}
    </svg>
  );
}
