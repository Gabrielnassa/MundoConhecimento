import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Props = {
  onConfirm: () => void;
  /** Tempo segurando para confirmar (ms). */
  holdMs?: number;
  label: string;
  children: ReactNode;
  className?: string;
};

/**
 * Botão que só age depois de segurado (padrão 1 s), com um anel que vai se
 * enchendo. Usado para "Voltar ao mapa", para a criança não sair sem querer.
 */
export function HoldButton({ onConfirm, holdMs = 1000, label, children, className }: Props) {
  const [progress, setProgress] = useState(0);
  const start = useRef<number | null>(null);
  const raf = useRef<number | null>(null);
  const confirmRef = useRef(onConfirm);
  useEffect(() => {
    confirmRef.current = onConfirm;
  }, [onConfirm]);

  const cancel = () => {
    start.current = null;
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    setProgress(0);
  };

  const begin = () => {
    if (start.current !== null) return;
    start.current = performance.now();
    const tick = () => {
      if (start.current === null) return;
      const p = Math.min(1, (performance.now() - start.current) / holdMs);
      setProgress(p);
      if (p >= 1) {
        cancel();
        confirmRef.current();
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => cancel, []);

  const r = 44;
  const circ = 2 * Math.PI * r;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'borda-crianca relative inline-flex h-20 w-20 items-center justify-center rounded-full bg-cartao text-[2.8rem] leading-none',
        'shadow-[0_5px_0_0_var(--color-borda)]',
        className,
      )}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        begin();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg
        className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)] -rotate-90"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--color-estrela)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - progress)}
        />
      </svg>
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
