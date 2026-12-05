import type { ReactNode } from 'react';
import { sfx } from '@/audio/sfx';
import { cn } from '@/lib/cn';

/** Ícone de alto-falante (desenho próprio, grande e claro). */
function SpeakerIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
      <path
        d="M8 18 H16 L27 9 V39 L16 30 H8 Z"
        fill="var(--color-azul)"
        stroke="var(--color-borda)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M32 17 Q37 24 32 31"
        stroke="var(--color-borda)"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M36 12 Q44 24 36 36"
        stroke="var(--color-borda)"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

type Props = {
  /** Repete o enunciado em áudio. */
  onListen?: () => void;
  /** Voltar (um toque só, pedido do usuário; antes era segurar 1 s). */
  onHome?: () => void;
  homeIcon?: string;
  homeLabel?: string;
  children?: ReactNode;
  className?: string;
};

/**
 * Barra fixa de toda tela da criança (rotina previsível):
 * 🔊 "Ouvir de novo" sempre no canto esquerdo, 🏠 "Voltar" sempre no direito.
 */
export function TopBar({
  onListen,
  onHome,
  homeIcon = '🏠',
  homeLabel = 'Voltar ao mapa',
  children,
  className,
}: Props) {
  return (
    <header className={cn('flex items-center justify-between gap-3 px-3 pt-3 sm:px-5 sm:pt-4', className)}>
      <div className="h-20 w-20 shrink-0">
        {onListen && (
          <button
            type="button"
            aria-label="Ouvir de novo"
            title="Ouvir de novo"
            data-testid="ouvir-de-novo"
            className="borda-crianca flex h-20 w-20 items-center justify-center rounded-full bg-cartao shadow-[0_5px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]"
            onClick={() => {
              sfx.play('pop');
              onListen();
            }}
          >
            <SpeakerIcon />
          </button>
        )}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
      <div className="h-20 w-20 shrink-0">
        {onHome && (
          <button
            type="button"
            aria-label={homeLabel}
            title={homeLabel}
            data-testid="voltar"
            className="borda-crianca flex h-20 w-20 items-center justify-center rounded-full bg-cartao text-[2.8rem] leading-none shadow-[0_5px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]"
            onClick={() => {
              sfx.play('pop');
              onHome();
            }}
          >
            <span aria-hidden="true">{homeIcon}</span>
          </button>
        )}
      </div>
    </header>
  );
}
