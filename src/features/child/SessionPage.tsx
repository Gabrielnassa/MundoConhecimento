import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ActivityRenderer } from '@/activities/ActivityRenderer';
import { promptPhrase } from '@/activities/prompt';
import { CONQUISTAS, EXTRAS, FALA, FRASES } from '@/audio/phrases';
import { sfx } from '@/audio/sfx';
import { celebrateSpeech, nameSpeech } from '@/audio/recordings';
import { voice } from '@/audio/voice';
import { BigButton } from '@/components/child/BigButton';
import { Mascot } from '@/components/child/Mascot';
import { ProgressFruits } from '@/components/child/ProgressFruits';
import { TopBar } from '@/components/child/TopBar';
import { activitiesOfTrail, getPhase, getTrail } from '@/content';
import { alvoFala, type AlvoFala } from '@/content/falaAlvo';
import { takeNewAchievements, takeNewFriends } from '@/data/achievements';
import { requestSync } from '@/store/syncStore';
import { abandonSession, finishSession, recordAttempt, recordSpeech, startSession } from '@/data/gameplay';
import { repo } from '@/data/repo';
import { isStreakCelebration, nextSuccessPhrase } from '@/engine/feedback';
import { buildSession } from '@/engine/session';
import { speechLevels } from '@/engine/speech';
import { maxLevelFor, prepareOptions } from '@/engine/support';
import { FASE_TREINO, faseDoTreino, montarTreino, temTreino } from '@/engine/treino';
import { carregarVozesDoTreino } from '@/data/vozAdulto';
import type { ErrorStage, Outcome, SpeechOutcome } from '@/engine/types';
import { soltarConfete } from '@/lib/confetti';
import { sleep } from '@/lib/random';
import { useApp } from '@/store/appStore';
import { useSessionStore } from '@/store/sessionStore';
import { Despedida } from './Despedida';
import { FaleAgora } from './FaleAgora';
import { SessionEnd } from './SessionEnd';

/**
 * Sessão curta (padrão 5 atividades). Para cada atividade:
 * acerto → plim + pulo + mascote comemorando + frase falada (sem repetir) +
 * estrela voando até a barra; a cada 3 acertos seguidos, confete.
 * Erro → acolhimento (ver useChoiceFeedback). Nunca há "game over".
 */
export function SessionPage() {
  const { trailId = '', phaseId = '' } = useParams();
  const navigate = useNavigate();
  const child = useApp((s) => s.child);
  const settings = useApp((s) => s.settings);
  const trail = getTrail(trailId);
  const ehTreino = trailId === 'falar' && phaseId === FASE_TREINO;
  const phase = ehTreino ? faseDoTreino() : getPhase(trailId, phaseId);
  const st = useSessionStore();
  const replay = useRef<() => void>(() => {});
  const started = useRef(false);
  const [flyingStar, setFlyingStar] = useState(0);
  const [descansando, setDescansando] = useState(false);
  /** "Agora fale!" aberto: a palavra e quem espera a resposta. */
  const [fala, setFala] = useState<{ alvo: AlvoFala; resolve: (s: SpeechOutcome | null) => void } | null>(
    null,
  );
  const reduced = !!settings?.reducedMotion;

  const begin = useCallback(async () => {
    if (!child || !settings || !trail || !phase) return;
    useSessionStore.getState().reset();
    const progress = await repo.getProgressMap(child.id);
    // Fala: o nível vem da prática (tentativas de fala), não dos acertos.
    const levels =
      trail.id === 'falar'
        ? speechLevels((await repo.listSpeechTrials(child.id)).filter((t) => t.trail === 'falar'))
        : {};
    let planned;
    if (ehTreino) {
      // Treino da fono: os exercícios dela, na ordem, cada um N vezes ("1 de 3").
      const plano = settings.speechPlan;
      if (!temTreino(plano)) return navigate('/trilha/falar', { replace: true });
      await carregarVozesDoTreino(child.id, plano);
      planned = montarTreino(plano, activitiesOfTrail('falar'), child.id).map(
        ({ activity, vez, vezes }, i) => {
          const level = levels[activity.skill] ?? 1;
          return {
            key: `${i}-${activity.id}`,
            activity,
            supportLevel: level,
            options: prepareOptions(activity, level, Math.random),
            delayedHint: false,
            review: false,
            ...(vezes > 1 ? { repeticao: { vez, vezes } } : {}),
          };
        },
      );
    } else {
      planned = buildSession({
        phase,
        trailActivities: activitiesOfTrail(trail.id),
        progress,
        size: settings.activitiesPerSession,
        maxLevel: maxLevelFor(settings.maxOptions),
        levels,
        // Os sons escolhidos pela fono só filtram o lugar "Falar".
        focus: trail.id === 'falar' ? (settings.speechTargets ?? []) : [],
      });
    }
    const session = await startSession({
      childId: child.id,
      trail: trail.id,
      phaseId: phase.id,
      activityIds: planned.map((p) => p.activity.id),
    });
    voice.preload(planned.map((p) => promptPhrase(p.activity).file));
    useSessionStore.getState().start(session, planned);
  }, [child, settings, trail, phase, ehTreino, navigate]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void begin();
  }, [begin]);

  const setReplay = useCallback((fn: () => void) => {
    replay.current = fn;
  }, []);

  const onMiss = useCallback((_stage: ErrorStage) => {
    const s = useSessionStore.getState();
    s.setMood('hmm');
    setTimeout(() => {
      if (useSessionStore.getState().status === 'jogando') useSessionStore.getState().setMood('feliz');
    }, 1600);
  }, []);

  const finish = useCallback(async () => {
    const s = useSessionStore.getState();
    if (!s.session || !phase) return;
    const { newSticker } = await finishSession(s.session, phase);
    const fresh = await takeNewAchievements(s.session.childId);
    const amigos = await takeNewFriends(s.session.childId);
    requestSync();
    useSessionStore.getState().finish(
      newSticker,
      fresh.map((a) => a.id),
      amigos.map((a) => a.id),
    );
    sfx.play('fanfarra');
    soltarConfete('grande', reduced);
    await voice.sequence([
      FRASES.fimSessao,
      ...(newSticker ? [FRASES.ganhouFigurinha] : []),
      ...(fresh.length ? [CONQUISTAS.novaConquista, ...fresh.map((a) => a.speak)] : []),
      ...(amigos.length ? [EXTRAS.temBau] : []),
    ]);
  }, [phase, reduced]);

  const goNext = useCallback(() => {
    const s = useSessionStore.getState();
    if (s.index + 1 >= s.planned.length) void finish();
    else s.next();
  }, [finish]);

  const onSolved = useCallback(
    async (outcome: Outcome) => {
      const s = useSessionStore.getState();
      const planned = s.planned[s.index];
      if (!s.session || !planned || !child || !settings) return;
      const streak = s.celebrate(outcome.result === 'correct');
      // Todo acerto é festa: musiquinha + confete (com movimento reduzido, só o "plim").
      if (reduced) sfx.play('acerto');
      else sfx.musiquinha();
      soltarConfete('pequeno', reduced);
      setFlyingStar((n) => n + 1);
      if (isStreakCelebration(streak)) {
        setTimeout(() => {
          sfx.play('festa');
          soltarConfete('grande', reduced);
        }, 450);
      }
      const phrase =
        outcome.result === 'demonstrated' ? FRASES.aprendeu : nextSuccessPhrase(child.tratamento);
      const { id, celebrate, celebrateAudio } = planned.activity;
      const extra = celebrate ? celebrateSpeech({ id, celebrate, celebrateAudio }) : null;
      // Aviso de transição (ajuda muito no autismo): a próxima é a última.
      const avisoFim = s.planned.length > 2 && s.index + 2 === s.planned.length;
      const speech = voice.sequence([
        phrase,
        ...(extra ? [extra] : []),
        ...(avisoFim ? [EXTRAS.maisUma] : []),
      ]);
      const saved = recordAttempt({
        session: s.session,
        planned,
        outcome,
        maxLevel: maxLevelFor(settings.maxOptions),
        micOn: settings.micOn ?? false,
      });
      await Promise.all([speech, sleep(1300)]);
      try {
        const { session } = await saved;
        useSessionStore.getState().setSession(session);
      } catch (e) {
        console.error('Falha ao salvar tentativa', e);
      }
      if (useSessionStore.getState().status !== 'comemorando') return;
      // "Agora fale!": a criança é convidada a dizer a palavra do acerto.
      const alvo = (settings.speechFollowUp ?? true) ? alvoFala(planned.activity) : null;
      if (alvo) {
        const antes = replay.current;
        replay.current = () => void voice.sequence([FALA.agoraFale, nameSpeech(alvo.texto)]);
        const fez = await new Promise<SpeechOutcome | null>((resolve) => setFala({ alvo, resolve }));
        setFala(null);
        replay.current = antes;
        const sess = useSessionStore.getState().session;
        if (fez && sess)
          await recordSpeech(sess, planned, fez, 'fale-agora', settings.micOn ?? false).catch((e: unknown) =>
            console.error('Falha ao salvar fala', e),
          );
        if (useSessionStore.getState().status !== 'comemorando') return;
      }
      if (settings.requireNextTap) useSessionStore.getState().waitNext();
      else goNext();
    },
    [child, settings, reduced, goNext],
  );

  const goHome = useCallback(async () => {
    voice.stop();
    const s = useSessionStore.getState();
    if (s.session && s.status !== 'fim') {
      await abandonSession(s.session, s.index, s.planned[s.index]?.activity.id ?? null);
    }
    navigate(`/trilha/${trailId}`);
  }, [navigate, trailId]);

  if (!trail || !phase) return <Navigate to="/mundo" replace />;

  const current = st.planned[st.index];
  const done = st.stars;

  if (descansando) return <Despedida mascot={trail.mascot} onBack={() => navigate('/mundo')} />;

  if (st.status === 'fim') {
    return (
      <SessionEnd
        stars={st.planned.length}
        sticker={st.newSticker ? phase.sticker : null}
        achievements={st.achievements}
        friends={st.friends}
        mascot={trail.mascot}
        onFriends={() => {
          voice.stop();
          navigate('/amigos');
        }}
        onPlayMore={() => {
          voice.stop();
          void begin();
        }}
        onRest={() => {
          voice.stop();
          setDescansando(true);
        }}
      />
    );
  }

  return (
    <div className="flex h-full flex-col" data-testid="sessao" data-status={st.status}>
      <TopBar onListen={() => replay.current()} onHome={goHome}>
        <div className="flex flex-col items-center">
          <ProgressFruits
            total={st.planned.length || 5}
            done={done}
            ultima={st.planned.length > 2 && st.index === st.planned.length - 1}
          />
          {current?.repeticao && (
            <p className="text-[0.9em] font-semibold text-tinta-suave" data-testid="repeticao">
              <span aria-hidden="true">🔁</span> {current.repeticao.vez} de {current.repeticao.vezes}
            </p>
          )}
        </div>
      </TopBar>

      <main className="relative min-h-0 flex-1 pt-2">
        {current && (
          <div
            key={current.key}
            className="h-full"
            data-activity={current.activity.id}
            data-type={current.activity.type}
          >
            <ActivityRenderer
              activity={current.activity}
              planned={current}
              onSolved={(o) => void onSolved(o)}
              onMiss={onMiss}
              setReplay={setReplay}
            />
          </div>
        )}
        {st.status === 'comemorando' && <div className="absolute inset-0 z-20" aria-hidden="true" />}
        {fala && (
          <FaleAgora
            key={fala.alvo.texto + st.index}
            alvo={fala.alvo}
            fonoMode={settings?.fonoMode ?? false}
            onDone={fala.resolve}
          />
        )}
      </main>

      <div className="pointer-events-none fixed bottom-2 left-2 h-24 w-24 max-sm:hidden sm:h-28 sm:w-28">
        <Mascot id={trail.mascot} mood={st.mood} pulse={st.moodPulse} className="h-full w-full" />
      </div>

      {st.status === 'esperando-proxima' && (
        <div className="fixed right-4 bottom-4 z-30">
          <BigButton tom="estrela" className="text-[1.2em]" onClick={goNext} falar="Próxima">
            Próxima ▶
          </BigButton>
        </div>
      )}

      <AnimatePresence>
        {flyingStar > 0 && st.status === 'comemorando' && (
          <motion.span
            key={flyingStar}
            className="pointer-events-none fixed z-40 text-[3em]"
            style={{ left: '50%', marginLeft: '-0.5em' }}
            initial={{ top: '55%', scale: 1.6, opacity: 1 }}
            animate={{ top: '1.2rem', scale: 0.6, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.75, ease: 'easeInOut' }}
            onAnimationComplete={(def) => {
              // A saída (opacity 0) também termina uma animação: só conta a chegada.
              if (def && typeof def === 'object' && !('top' in def)) return;
              sfx.play('estrela');
              useSessionStore.getState().addStar();
              setFlyingStar(0);
            }}
            aria-hidden="true"
          >
            ⭐
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
