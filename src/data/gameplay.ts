/**
 * Serviço que liga o jogo aos dados: abre sessão, grava tentativas,
 * atualiza a adaptação e fecha a sessão (com figurinha da fase).
 */
import type { Phase, SupportLevel, TrailId } from '@/content/schema';
import { applyAttempt, closeSession, type LevelChange } from '@/engine/adaptation';
import type { Outcome, PlannedActivity } from '@/engine/types';
import { uid } from '@/lib/random';
import { repo } from './repo';
import type { Session } from './types';

export async function startSession(input: {
  childId: string;
  trail: TrailId;
  phaseId: string;
  activityIds: string[];
}): Promise<Session> {
  await repo.closeStaleSessions();
  const session: Session = {
    id: uid(),
    childId: input.childId,
    trail: input.trail,
    phaseId: input.phaseId,
    startedAt: new Date().toISOString(),
    endedAt: null,
    plannedCount: input.activityIds.length,
    activityIds: input.activityIds,
    completedCount: 0,
    status: 'em_andamento',
    abandonedAtIndex: null,
    abandonedActivityId: null,
    synced: 0,
  };
  await repo.saveSession(session);
  return session;
}

export async function recordAttempt(input: {
  session: Session;
  planned: PlannedActivity;
  outcome: Outcome;
  maxLevel: SupportLevel;
}): Promise<{ session: Session; change: LevelChange }> {
  const { session, planned, outcome, maxLevel } = input;
  const a = planned.activity;
  await repo.addAttempt({
    sessionId: session.id,
    childId: session.childId,
    activityId: a.id,
    activityType: a.type,
    skill: a.skill,
    trail: a.trail,
    supportLevel: planned.supportLevel,
    result: outcome.result,
    errorsBeforeCorrect: outcome.errors,
    responseTimeMs: Math.round(outcome.responseTimeMs),
    review: planned.review,
  });
  const prev = await repo.getProgress(session.childId, a.skill);
  const { progress, change } = applyAttempt(prev, outcome.result, maxLevel);
  await repo.saveProgress(progress);
  const updated: Session = { ...session, completedCount: session.completedCount + 1 };
  await repo.saveSession(updated);
  return { session: updated, change };
}

/** Fecha a sessão. Devolve a figurinha ganha (1ª vez que a fase é concluída). */
export async function finishSession(
  session: Session,
  phase: Phase,
): Promise<{ session: Session; newSticker: boolean }> {
  const alreadyDone = await repo.completedPhaseIds(session.childId);
  const done: Session = { ...session, status: 'concluida', endedAt: new Date().toISOString() };
  await repo.saveSession(done);

  // Critério de domínio por habilidade (resultados desta sessão).
  const attempts = await repo.listSessionAttempts(session.id);
  const bySkill = new Map<string, Outcome['result'][]>();
  for (const at of attempts) bySkill.set(at.skill, [...(bySkill.get(at.skill) ?? []), at.result]);
  for (const [skill, results] of bySkill) {
    const prev = await repo.getProgress(session.childId, skill);
    await repo.saveProgress(closeSession(prev, session.id, results));
  }

  const newSticker = !alreadyDone.has(phase.id);
  if (newSticker)
    await repo.addReward({ childId: session.childId, kind: 'figurinha', ref: phase.sticker.id });
  return { session: done, newSticker };
}

export async function abandonSession(
  session: Session,
  index: number,
  activityId: string | null,
): Promise<void> {
  await repo.saveSession({
    ...session,
    status: 'abandonada',
    endedAt: new Date().toISOString(),
    abandonedAtIndex: index,
    abandonedActivityId: activityId,
  });
}
