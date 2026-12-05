/** Utilitários de sorteio. Aceitam um gerador para testes determinísticos. */
export type Rng = () => number;

export function shuffle<T>(arr: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

export function pick<T>(arr: readonly T[], rng: Rng = Math.random): T {
  if (!arr.length) throw new Error('pick: lista vazia');
  return arr[Math.floor(rng() * arr.length)] as T;
}

/** Gerador pseudoaleatório com semente (mulberry32), para testes. */
export function seeded(seed: number): Rng {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function uid(prefix = ''): string {
  const c = globalThis.crypto;
  const id =
    c && 'randomUUID' in c
      ? c.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return prefix ? `${prefix}_${id}` : id;
}

export function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}
