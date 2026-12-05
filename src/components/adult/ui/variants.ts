import { cva } from 'class-variance-authority';

/** Variantes de botão (padrão shadcn/ui), alvo mínimo 44 px (WCAG 2.5.5). */
export const buttonVariants = cva(
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-base font-bold transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-azul text-white hover:bg-[#185c94]',
        secondary: 'border-2 border-tinta/20 bg-cartao text-tinta hover:bg-azul-claro',
        ghost: 'text-tinta hover:bg-azul-claro',
        danger: 'border-2 border-[#9b1c1c] bg-cartao text-[#9b1c1c] hover:bg-[#fdecec]',
        link: 'min-h-0 px-0 text-azul underline underline-offset-4',
      },
      size: { default: '', sm: 'min-h-9 px-3 text-sm', lg: 'min-h-12 px-6 text-lg' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);
