import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { sfx } from '@/audio/sfx';
import { voice, type SpeakInput } from '@/audio/voice';
import { cn } from '@/lib/cn';

type Tom = 'neutro' | 'verde' | 'lilas' | 'pessego' | 'azul' | 'estrela';

const TONS: Record<Tom, string> = {
  neutro: 'bg-cartao',
  verde: 'bg-verde-claro',
  lilas: 'bg-lilas-claro',
  pessego: 'bg-pessego-claro',
  azul: 'bg-azul-claro',
  estrela: 'bg-estrela-claro',
};

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  children: ReactNode;
  tom?: Tom;
  /** Rótulo falado ao tocar (todo ícone tem rótulo em áudio). */
  falar?: SpeakInput;
  /** Som de toque (padrão: pop). */
  semSom?: boolean;
};

/**
 * Botão gigante da área da criança: alvo mínimo 80×80 px, borda grossa,
 * resposta visual imediata ao toque (< 100 ms, via CSS :active).
 */
export function BigButton({
  children,
  tom = 'neutro',
  falar,
  semSom,
  className,
  onClick,
  type,
  ...rest
}: Props) {
  return (
    <button
      type={type ?? 'button'}
      className={cn(
        'borda-crianca inline-flex min-h-20 min-w-20 items-center justify-center gap-3 rounded-bolha px-6 py-3',
        'font-titulo text-[1em] font-semibold text-tinta shadow-[0_6px_0_0_var(--color-borda)]',
        'transition-transform duration-75 active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]',
        'disabled:opacity-40',
        TONS[tom],
        className,
      )}
      onClick={(e) => {
        if (!semSom) sfx.play('pop');
        if (falar) void voice.speak(falar);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
