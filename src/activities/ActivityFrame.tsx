import type { ReactNode } from 'react';
import { Picture } from '@/components/pictures/Picture';
import { cn } from '@/lib/cn';

/**
 * Moldura igual em todas as atividades (rotina previsível):
 * enunciado (imagem + texto sempre visível) em cima, interação embaixo.
 */
export function ActivityFrame({
  text,
  image,
  children,
  className,
}: {
  text: string;
  image?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex h-full min-h-0 flex-col items-center gap-3 px-4 pb-4 sm:gap-5', className)}>
      <div className="flex w-full max-w-4xl items-center justify-center gap-4">
        {image && (
          <div className="borda-crianca flex h-28 w-28 shrink-0 items-center justify-center rounded-[1.75rem] bg-cartao p-2 sm:h-36 sm:w-36">
            <Picture src={image} className="h-full w-full" />
          </div>
        )}
        <p
          className="text-center text-[1.35em] leading-tight font-semibold text-tinta"
          data-testid="enunciado"
        >
          {text}
        </p>
      </div>
      <div className="flex w-full max-w-5xl min-h-0 flex-1 items-center justify-center">{children}</div>
    </div>
  );
}
