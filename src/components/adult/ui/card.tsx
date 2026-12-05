import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export function Card({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-2xl border-2 border-tinta/15 bg-cartao p-5 shadow-sm', className)} {...p} />
  );
}

export function CardTitle({ className, ...p }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn('text-xl font-extrabold text-tinta', className)} {...p} />;
}

export function CardDescription({ className, ...p }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-base text-tinta-suave', className)} {...p} />;
}
