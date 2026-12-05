import { useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { cn } from '@/lib/cn';
import { ActivityFrame } from '../ActivityFrame';
import { promptPhrase } from '../prompt';
import type { ActivityProps } from '../types';
import { strokesFor } from './glyphs';
import { advance, isStrokeDone, samplePath, type Pt } from './sampler';

const PALETA = ['#1E6FD9', '#E0352B', '#2E9D4A', '#F57C00', '#8E44AD', '#EC6FA8', '#D4A100', '#8D5524'];
const PARADO_MS = 7000;

/**
 * Traçar letras e números: trilho largo, ponto de partida verde, bolinha que
 * mostra a direção, tolerância alta ao desvio e escolha de cor. Se a criança
 * ficar parada, a mãozinha mostra o caminho (conta como ajuda).
 */
export function TraceActivity({ activity, planned, onSolved, setReplay }: ActivityProps<'trace'>) {
  const { glyph, word, image } = activity.trace;
  const reduce = useReducedMotion();
  const { strokes, width } = useMemo(() => strokesFor(glyph), [glyph]);
  const sampled = useMemo(() => strokes.map((d) => samplePath(d)), [strokes]);
  const radius = planned.supportLevel <= 2 ? 16 : 12;

  const [strokeIdx, setStrokeIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [color, setColor] = useState(PALETA[0]!);
  const [demo, setDemo] = useState(false);
  const [done, setDone] = useState(false);
  const state = useRef({
    stroke: 0,
    progress: 0,
    pressed: false,
    lastMove: 0,
    start: 0,
    demo: false,
    done: false,
  });
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    state.current.start = performance.now();
    state.current.lastMove = performance.now();
    const speak = () => void voice.sequence([promptPhrase(activity), FRASES.tracarComece]);
    setReplay(speak);
    speak();
  }, [activity, setReplay]);

  // Ficou parado: a mãozinha mostra o caminho.
  useEffect(() => {
    const t = setInterval(() => {
      const s = state.current;
      if (!s.done && !s.demo && performance.now() - s.lastMove > PARADO_MS) {
        s.demo = true;
        setDemo(true);
        void voice.speak(FRASES.tracarSiga);
      }
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const toSvg = useCallback(
    (clientX: number, clientY: number): Pt | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const r = svg.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      const vbW = width + 20;
      const vbH = 110;
      // preserveAspectRatio "xMidYMid meet": calcula a escala e o deslocamento.
      const scale = Math.min(r.width / vbW, r.height / vbH);
      const offX = (r.width - vbW * scale) / 2;
      const offY = (r.height - vbH * scale) / 2;
      return { x: (clientX - r.left - offX) / scale - 10, y: (clientY - r.top - offY) / scale - 5 };
    },
    [width],
  );

  const handle = (clientX: number, clientY: number) => {
    const s = state.current;
    if (s.done) return;
    const p = toSvg(clientX, clientY);
    const pts = sampled[s.stroke];
    if (!p || !pts) return;
    const next = advance(pts, s.progress, p, radius);
    if (next === s.progress) return;
    s.progress = next;
    s.lastMove = performance.now();
    setProgress(next);
    if (isStrokeDone(pts, next)) {
      sfx.play('conta');
      if (s.stroke + 1 < sampled.length) {
        s.stroke += 1;
        s.progress = 0;
        setStrokeIdx(s.stroke);
        setProgress(0);
      } else {
        s.done = true;
        setDone(true);
        onSolved({
          result: s.demo ? 'correct_with_hint' : 'correct',
          errors: 0,
          responseTimeMs: performance.now() - s.start,
        });
      }
    }
  };

  const current = sampled[strokeIdx] ?? [];
  const start = current[0];
  const dir = current[Math.min(4, current.length - 1)];
  const arrowAngle = start && dir ? (Math.atan2(dir.y - start.y, dir.x - start.x) * 180) / Math.PI : 0;
  const partial = current
    .slice(0, progress + 1)
    .map((p) => `${p.x},${p.y}`)
    .join(' ');

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex h-full w-full items-center justify-center gap-4 portrait:flex-col">
        <svg
          ref={svgRef}
          viewBox={`-10 -5 ${width + 20} 110`}
          className="borda-crianca aspect-square h-full max-h-[min(62vh,30rem)] w-auto max-w-full touch-none rounded-[2rem] bg-cartao portrait:max-h-[46vh]"
          style={{ aspectRatio: `${width + 20} / 110` }}
          role="img"
          aria-label={`Traçar ${glyph}`}
          data-testid="tracado"
          data-traco={strokeIdx}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            state.current.pressed = true;
            handle(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (state.current.pressed) handle(e.clientX, e.clientY);
          }}
          onPointerUp={() => (state.current.pressed = false)}
          onPointerCancel={() => (state.current.pressed = false)}
        >
          {/* Trilho largo */}
          {strokes.map((d, i) => (
            <path
              key={`r${i}`}
              d={d}
              stroke="#EDE5D6"
              strokeWidth={20}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {strokes.map((d, i) => (
            <path
              key={`g${i}`}
              d={d}
              stroke="#9AA3B2"
              strokeWidth={1.6}
              strokeDasharray="4 5"
              fill="none"
              strokeLinecap="round"
            />
          ))}
          {/* Traços já feitos */}
          {strokes.slice(0, strokeIdx).map((d, i) => (
            <path
              key={`d${i}`}
              d={d}
              stroke={color}
              strokeWidth={12}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {done && (
            <path
              d={strokes[strokeIdx]}
              stroke={color}
              strokeWidth={12}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {!done && progress > 0 && (
            <polyline
              points={partial}
              stroke={color}
              strokeWidth={12}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {/* Início e direção */}
          {!done && start && (
            <g>
              <circle
                cx={start.x}
                cy={start.y}
                r={8}
                fill="#2E9D4A"
                stroke="#1F2A44"
                strokeWidth={2}
                className={progress === 0 ? 'animate-pulsar' : ''}
                style={{ transformOrigin: `${start.x}px ${start.y}px` }}
              />
              <path
                d="M-4 -5 L5 0 L-4 5 Z"
                fill="#1F2A44"
                transform={`translate(${start.x} ${start.y}) rotate(${arrowAngle}) translate(14 0)`}
              />
              {!reduce && progress === 0 && (
                <circle r={4.5} fill="#F2B705" stroke="#1F2A44" strokeWidth={1.5}>
                  <animateMotion dur="2.2s" repeatCount="indefinite" path={strokes[strokeIdx]} />
                </circle>
              )}
              {demo && (
                <text fontSize={18} textAnchor="middle" dominantBaseline="hanging" data-testid="maozinha">
                  👆
                  <animateMotion dur="2.6s" repeatCount="indefinite" path={strokes[strokeIdx]} />
                </text>
              )}
            </g>
          )}
        </svg>
        <div className="flex shrink-0 flex-col items-center gap-3 portrait:flex-row">
          {image && word && (
            <div className="borda-crianca flex flex-col items-center rounded-[1.5rem] bg-cartao px-3 py-2">
              <Picture src={image} className="h-16 w-16" />
              <span className="text-[0.8em] font-semibold">{word}</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 portrait:grid-cols-4" role="radiogroup" aria-label="Cores">
            {PALETA.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                aria-label={`cor ${c}`}
                onClick={() => {
                  sfx.play('pop');
                  setColor(c);
                }}
                className={cn(
                  'h-16 w-16 rounded-full border-4 border-borda',
                  color === c && 'ring-4 ring-brilho ring-offset-2',
                )}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>
      </div>
    </ActivityFrame>
  );
}
