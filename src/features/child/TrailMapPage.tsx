import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { EXTRAS, FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { phaseSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { Mascot } from '@/components/child/Mascot';
import { TopBar } from '@/components/child/TopBar';
import { Picture } from '@/components/pictures/Picture';
import { getTrail } from '@/content';
import { TRAIL_BG, TRAIL_INK } from '@/content/trailColors';
import { repo } from '@/data/repo';
import { FASE_TREINO, diasComTreino, ehDiaDeTreino, hojeLocal, temTreino } from '@/engine/treino';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';
import { RestScreen } from './RestScreen';
import { useDailyLimitReached } from './useDailyLimit';

/**
 * Mapa da trilha: um caminho com paradas (fases). Fase concluída ganha
 * estrela; a próxima pulsa suavemente; as futuras ficam esmaecidas
 * (sem cadeados assustadores).
 */
export function TrailMapPage() {
  const { trailId = '' } = useParams();
  const navigate = useNavigate();
  const child = useApp((s) => s.child);
  const settings = useApp((s) => s.settings);
  const trail = getTrail(trailId);
  const limitReached = useDailyLimitReached();
  const [nudge, setNudge] = useState(0);
  const { data: done } = useQuery({
    queryKey: ['completedPhases', child?.id],
    queryFn: () => repo.completedPhaseIds(child!.id),
    enabled: !!child,
    staleTime: 0,
  });
  const plano = trailId === 'falar' ? settings?.speechPlan : undefined;
  const { data: diasTreino } = useQuery({
    queryKey: ['diasTreino', child?.id],
    queryFn: async () => diasComTreino(await repo.listSessions(child!.id)),
    enabled: !!child && temTreino(plano),
    staleTime: 0,
  });

  if (!trail) return <Navigate to="/mundo" replace />;
  if (!child || !settings || !done) return null;
  if (limitReached) return <RestScreen />;

  const nextIndex = trail.phases.findIndex((p) => !done.has(p.id));
  const current = nextIndex === -1 ? trail.phases.length - 1 : nextIndex;
  const playable = (i: number) => settings.unlockAllPhases || i <= current;

  return (
    <div className={cn('flex h-full flex-col', TRAIL_BG[trail.color])}>
      <TopBar
        onListen={() => void voice.speak(FRASES.escolhaFase)}
        onHome={() => navigate('/mundo')}
        homeLabel="Voltar ao mundo"
      >
        <h1 className="text-center text-[1.2em] font-semibold">{trail.name}</h1>
      </TopBar>
      <main className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-28">
        {temTreino(plano) && (
          <TreinoDeHoje
            feito={!!diasTreino?.has(hojeLocal())}
            diaDeTreino={ehDiaDeTreino(plano)}
            onClick={() => {
              sfx.play('pop');
              void voice.speak(EXTRAS.treinoHoje);
              navigate(`/jogar/falar/${FASE_TREINO}`);
            }}
          />
        )}
        <ol className="relative mx-auto flex max-w-xl flex-col gap-2" aria-label="Paradas da trilha">
          {/* Caminho tracejado atrás das paradas */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <path
              d={trail.phases
                .map((_, i) => {
                  const y = ((i + 0.5) / trail.phases.length) * 100;
                  const x = i % 2 === 0 ? 28 : 72;
                  return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                })
                .join(' ')}
              stroke={TRAIL_INK[trail.color]}
              strokeWidth="1.4"
              strokeDasharray="3 3"
              fill="none"
              opacity="0.45"
              vectorEffect="non-scaling-stroke"
              style={{ strokeWidth: 10 }}
            />
          </svg>
          {trail.phases.map((phase, i) => {
            const completed = done.has(phase.id);
            const isNext = i === current && !completed;
            const canPlay = playable(i);
            return (
              <li
                key={phase.id}
                className={cn('relative flex', i % 2 === 0 ? 'justify-start pl-[8%]' : 'justify-end pr-[8%]')}
              >
                <motion.button
                  type="button"
                  data-testid={`fase-${phase.id}`}
                  data-estado={completed ? 'concluida' : isNext ? 'proxima' : canPlay ? 'livre' : 'futura'}
                  aria-label={phase.name}
                  animate={!canPlay && nudge ? { x: [0, -6, 6, 0] } : undefined}
                  key={`${phase.id}-${!canPlay ? nudge : 0}`}
                  onClick={() => {
                    if (!canPlay) {
                      sfx.play('pop');
                      void voice.speak(FRASES.primeiroEsta);
                      setNudge((n) => n + 1);
                      return;
                    }
                    sfx.play('pop');
                    void voice.speak(phaseSpeech(trail.id, phase));
                    navigate(`/jogar/${trail.id}/${phase.id}`);
                  }}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className={cn(
                      'borda-crianca relative flex h-28 w-28 items-center justify-center rounded-full bg-cartao p-4 shadow-[0_6px_0_0_var(--color-borda)] sm:h-32 sm:w-32',
                      isNext && 'animate-pulsar ring-8 ring-brilho',
                      !canPlay && 'border-dashed border-tinta-suave/50 shadow-none',
                    )}
                  >
                    <Picture src={phase.icon} className={cn('h-full w-full', !canPlay && 'opacity-35')} />
                    {completed && (
                      <span className="absolute -top-3 -right-3 text-[1.6em]" aria-label="concluída">
                        ⭐
                      </span>
                    )}
                  </span>
                  <span
                    className={cn(
                      'rounded-full bg-cartao/90 px-3 text-[0.85em] font-semibold',
                      !canPlay && 'text-tinta-suave',
                    )}
                  >
                    {phase.name}
                  </span>
                </motion.button>
                {isNext && (
                  <div className={cn('absolute top-2 h-24 w-24', i % 2 === 0 ? 'right-[6%]' : 'left-[6%]')}>
                    <Mascot id={trail.mascot} className="h-full w-full" />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}

/** Treino montado pela fono: fica no topo do lugar "Vamos falar". */
function TreinoDeHoje({
  feito,
  diaDeTreino,
  onClick,
}: {
  feito: boolean;
  diaDeTreino: boolean;
  onClick: () => void;
}) {
  return (
    <div className="mx-auto mb-4 flex max-w-xl justify-center">
      <button
        type="button"
        onClick={onClick}
        data-testid="treino-hoje"
        data-feito={feito || undefined}
        className={cn(
          'borda-crianca relative flex min-h-24 items-center gap-3 rounded-[2rem] bg-estrela-claro px-6 py-3 shadow-[0_6px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]',
          diaDeTreino && !feito && 'ring-8 ring-brilho',
        )}
      >
        <span
          className={cn('text-[2.6rem] leading-none', diaDeTreino && !feito && 'animate-pulsar')}
          aria-hidden="true"
        >
          ⭐
        </span>
        <span className="text-[1.1em] font-semibold">{diaDeTreino ? 'Treino de hoje' : 'Meu treino'}</span>
        {feito && (
          <span className="absolute -top-3 -right-3 text-[1.6rem]" aria-label="feito hoje">
            ✅
          </span>
        )}
      </button>
    </div>
  );
}
