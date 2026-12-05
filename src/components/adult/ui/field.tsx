import type { InputHTMLAttributes, LabelHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export function Label({ className, ...p }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn('block text-base font-bold text-tinta', className)} {...p} />;
}

export function Input({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'min-h-11 w-full rounded-xl border-2 border-tinta/25 bg-white px-3 text-lg text-tinta placeholder:text-tinta-suave/70',
        className,
      )}
      {...p}
    />
  );
}

export function Select({ className, ...p }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'min-h-11 w-full rounded-xl border-2 border-tinta/25 bg-white px-3 text-lg text-tinta',
        className,
      )}
      {...p}
    />
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-1 text-sm text-tinta-suave">{children}</p>;
}

/** Interruptor acessível (checkbox nativo estilizado). */
export function Switch({
  checked,
  onChange,
  label,
  description,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  id: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <div>
        <label htmlFor={id} className="text-base font-bold text-tinta">
          {label}
        </label>
        {description && <p className="text-sm text-tinta-suave">{description}</p>}
      </div>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="relative h-8 w-14 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-tinta/30 bg-[#c7ccd6] transition-colors before:absolute before:top-0.5 before:left-0.5 before:h-6 before:w-6 before:rounded-full before:bg-white before:shadow before:transition-transform checked:bg-verde checked:before:translate-x-6"
      />
    </div>
  );
}

/** Grupo de opções (rádio) com botões grandes. */
export function Choice<T extends string | number>({
  name,
  value,
  options,
  onChange,
  legend,
}: {
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  legend: string;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-base font-bold text-tinta">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={String(o.value)}
            className={cn(
              'cursor-pointer rounded-xl border-2 px-4 py-2 text-base font-bold has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-azul',
              value === o.value
                ? 'border-azul bg-azul-claro text-tinta'
                : 'border-tinta/20 bg-white text-tinta-suave',
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
