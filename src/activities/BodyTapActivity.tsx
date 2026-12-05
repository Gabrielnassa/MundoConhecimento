import { useEffect, useMemo } from 'react';
import { BodyFigure } from '@/components/pictures/BodyFigure';
import { BODY_PARTS } from '@/content/schema';
import { BODY_TARGETS_BY_LEVEL } from '@/engine/support';
import { cn } from '@/lib/cn';
import { ActivityFrame } from './ActivityFrame';
import { BODY_NAMES, BODY_REGIONS, BODY_VIEWBOX, larguraFigura } from './bodyParts';
import { PointingHand } from './PointingHand';
import { speakPrompt } from './prompt';
import type { ActivityProps } from './types';
import { useChoiceFeedback } from './useChoiceFeedback';

/**
 * Esquema corporal ("Toque no nariz"): a criança toca a parte na figura.
 * Nos níveis 1–3 só algumas partes ficam marcadas com um contorno tracejado
 * (2, 2, 3: menos escolhas, como nas outras atividades); no nível 4 todas
 * valem e nada fica marcado. Mesma escada de acolhimento das escolhas.
 */
export function BodyTapActivity({
  activity,
  planned,
  onSolved,
  onMiss,
  setReplay,
}: ActivityProps<'body-tap'>) {
  const { view } = activity.body;
  const vb = BODY_VIEWBOX[view];
  const fb = useChoiceFeedback({ planned, onSolved, onMiss, answer: activity.answer });

  useEffect(() => {
    setReplay(() => void speakPrompt(activity));
    void speakPrompt(activity);
  }, [activity, setReplay]);

  const n = BODY_TARGETS_BY_LEVEL[planned.supportLevel];
  const candidatas = useMemo(() => {
    const todas: readonly string[] = BODY_PARTS[view];
    if (!n) return todas;
    const i = Math.max(0, todas.indexOf(activity.answer));
    return Array.from({ length: Math.min(n, todas.length) }, (_, k) => todas[(i + k) % todas.length]!);
  }, [activity.answer, n, view]);
  const marcar = n > 0;
  const mostrando = fb.stateFor(activity.answer).pointing;

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="relative" style={{ width: larguraFigura(view), aspectRatio: `${vb.w} / ${vb.h}` }}>
        <BodyFigure view={view} />
        {candidatas.flatMap((part) =>
          (BODY_REGIONS[part] ?? []).map((r, k) => {
            const st = fb.stateFor(part);
            const apagada = st.faded || (mostrando && part !== activity.answer);
            return (
              <button
                key={`${part}-${k}`}
                type="button"
                data-part={part}
                data-glow={st.glow || undefined}
                aria-label={BODY_NAMES[part] ?? part}
                disabled={apagada}
                onClick={() => fb.choose(part)}
                className={cn(
                  'absolute rounded-[45%] transition-opacity duration-300',
                  marcar && 'border-4 border-dashed border-tinta/50 bg-cartao/10',
                  apagada && 'opacity-0',
                  st.glow && 'dica-brilho',
                  st.solved && 'bg-estrela/30',
                )}
                style={{
                  left: `${(100 * r.x) / vb.w}%`,
                  top: `${(100 * r.y) / vb.h}%`,
                  width: `${(100 * r.w) / vb.w}%`,
                  height: `${(100 * r.h) / vb.h}%`,
                }}
              >
                {st.pointing && k === 0 && <PointingHand />}
              </button>
            );
          }),
        )}
      </div>
    </ActivityFrame>
  );
}
