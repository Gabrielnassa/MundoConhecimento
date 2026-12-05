/**
 * Amostrador de caminhos SVG (M, L, Q, C absolutos) em pontos igualmente
 * espaçados, e a regra de avanço do traçado — tudo puro e testável.
 */
export type Pt = { x: number; y: number };

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

function quad(p0: Pt, p1: Pt, p2: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

/** Pontos bem densos ao longo do caminho (antes de reespaçar). */
function densePoints(d: string): Pt[] {
  const toks = d.match(/[MLQC]|-?\d*\.?\d+/g) ?? [];
  const pts: Pt[] = [];
  let cur: Pt = { x: 0, y: 0 };
  let i = 0;
  const num = () => Number(toks[i++]);
  const pt = (): Pt => ({ x: num(), y: num() });
  let cmd = 'M';
  while (i < toks.length) {
    if (/[MLQC]/.test(toks[i]!)) cmd = toks[i++]!;
    if (cmd === 'M') {
      cur = pt();
      pts.push(cur);
      cmd = 'L';
    } else if (cmd === 'L') {
      const p = pt();
      for (let k = 1; k <= 40; k++)
        pts.push({ x: cur.x + ((p.x - cur.x) * k) / 40, y: cur.y + ((p.y - cur.y) * k) / 40 });
      cur = p;
    } else if (cmd === 'Q') {
      const c = pt();
      const p = pt();
      for (let k = 1; k <= 40; k++) pts.push(quad(cur, c, p, k / 40));
      cur = p;
    } else if (cmd === 'C') {
      const c1 = pt();
      const c2 = pt();
      const p = pt();
      for (let k = 1; k <= 60; k++) pts.push(cubic(cur, c1, c2, p, k / 60));
      cur = p;
    } else {
      i++;
    }
  }
  return pts;
}

/** Pontos espaçados de `step` unidades ao longo do traço. */
export function samplePath(d: string, step = 2.5): Pt[] {
  const dense = densePoints(d);
  if (dense.length < 2) return dense;
  const out: Pt[] = [dense[0]!];
  let acc = 0;
  for (let i = 1; i < dense.length; i++) {
    acc += dist(dense[i - 1]!, dense[i]!);
    if (acc >= step) {
      out.push(dense[i]!);
      acc = 0;
    }
  }
  const last = dense[dense.length - 1]!;
  if (dist(out[out.length - 1]!, last) > 0.5) out.push(last);
  return out;
}

export function pathLength(points: Pt[]): number {
  let l = 0;
  for (let i = 1; i < points.length; i++) l += dist(points[i - 1]!, points[i]!);
  return l;
}

/**
 * Avança o progresso do traço: procura, entre os próximos `lookahead` pontos,
 * o mais adiantado que está a até `radius` do dedo. Sair do caminho não volta
 * nem "erra" nada — só não avança (tolerância alta, sem punição).
 */
export function advance(points: Pt[], progress: number, finger: Pt, radius: number, lookahead = 14): number {
  let best = progress;
  const end = Math.min(points.length - 1, progress + lookahead);
  for (let i = progress; i <= end; i++) {
    if (dist(points[i]!, finger) <= radius) best = i;
  }
  return best;
}

export function isStrokeDone(points: Pt[], progress: number): boolean {
  return progress >= points.length - 2;
}
