/** Grupo de N objetos iguais, organizados em fileiras (comparar mais/menos). */
export function ManyPicture({ emoji, n }: { emoji: string; n: number }) {
  const count = Math.max(1, Math.min(10, n));
  const cols = count <= 2 ? count : count <= 4 ? 2 : 3;
  return (
    <span
      className="grid h-full w-full place-content-center gap-[4%]"
      style={{ gridTemplateColumns: `repeat(${cols}, auto)`, containerType: 'size' }}
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="leading-none"
          style={{ fontSize: `${count <= 2 ? 34 : count <= 4 ? 28 : 20}cqmin` }}
        >
          {emoji}
        </span>
      ))}
    </span>
  );
}

/** Objeto com etiqueta de preço ("R$ 1"). */
export function PricePicture({ emoji, value }: { emoji: string; value: string }) {
  return (
    <span
      className="relative flex h-full w-full flex-col items-center justify-center"
      style={{ containerType: 'size' }}
    >
      <span className="leading-none" style={{ fontSize: '52cqmin' }}>
        {emoji}
      </span>
      <span
        className="mt-[4%] rounded-full border-[3px] border-borda bg-estrela-claro px-[8%] font-titulo font-semibold leading-tight text-tinta"
        style={{ fontSize: '17cqmin' }}
      >
        R$ {value}
      </span>
    </span>
  );
}
