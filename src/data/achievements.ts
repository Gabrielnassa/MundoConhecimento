import { TRAILS, getActivity } from '@/content';
import { AMIGOS, amigosGanhos } from '@/content/amigos';
import {
  earnedAchievements,
  newAchievements,
  totalStars,
  type AchievementInput,
} from '@/engine/achievements';
import { repo } from './repo';

const seenKey = (childId: string) => `conquistasVistas:${childId}`;

export async function loadAchievementInput(childId: string): Promise<AchievementInput> {
  const [attempts, sessions, rewards, days] = await Promise.all([
    repo.listAttempts(childId),
    repo.listSessions(childId),
    repo.listRewards(childId),
    repo.playDays(childId),
  ]);
  return {
    attempts,
    sessions,
    stickers: rewards.filter((r) => r.kind === 'figurinha').map((r) => r.ref),
    playDays: days.length,
    trails: TRAILS,
    typeOf: (id) => getActivity(id)?.type,
  };
}

/** Tudo o que a tela "Minha coleção" mostra. */
export async function loadCollection(childId: string) {
  const input = await loadAchievementInput(childId);
  return {
    stars: totalStars(input),
    stickers: new Set(input.stickers),
    achievements: earnedAchievements(input),
  };
}

/** Conquistas recém-ganhas (para comemorar no fim da sessão); marca como vistas. */
export async function takeNewAchievements(childId: string) {
  const input = await loadAchievementInput(childId);
  const seen = (await repo.getMeta<string[]>(seenKey(childId))) ?? [];
  const fresh = newAchievements(input, seen);
  if (fresh.length) await repo.setMeta(seenKey(childId), [...seen, ...fresh.map((a) => a.id)]);
  return fresh;
}

const amigosKey = (childId: string) => `amigosVistos:${childId}`;

/**
 * Amigos que o baú de surpresas ainda não mostrou (um a cada
 * ESTRELAS_POR_AMIGO estrelas); marca como vistos.
 */
export async function takeNewFriends(childId: string) {
  const ganhos = amigosGanhos(totalStars(await loadAchievementInput(childId)));
  const vistos = (await repo.getMeta<number>(amigosKey(childId))) ?? 0;
  if (ganhos <= vistos) return [];
  await repo.setMeta(amigosKey(childId), ganhos);
  return AMIGOS.slice(vistos, ganhos);
}
