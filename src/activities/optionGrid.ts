/** Grade de opções: 2 lado a lado; 3 em linha; 4 em 2×2 no retrato e em linha na paisagem. */
export function optionGridClass(n: number): string {
  if (n <= 2) return 'grid w-full max-w-2xl grid-cols-2 gap-5 sm:gap-8';
  if (n === 3) return 'grid w-full max-w-4xl grid-cols-3 gap-4 sm:gap-6';
  return 'grid w-full max-w-2xl grid-cols-2 gap-4 sm:gap-6 landscape:max-w-5xl landscape:grid-cols-4';
}
