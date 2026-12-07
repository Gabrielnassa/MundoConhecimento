/**
 * Repositório local (IndexedDB). Toda escrita marca `synced: 0` para a fila
 * de sincronização com o Supabase (quando configurado).
 */
import { newSkillProgress, type SkillProgress } from '@/engine/adaptation';
import { uid } from '@/lib/random';
import { getDB } from './db';
import {
  defaultSettings,
  migrateSettings,
  type Attempt,
  type Child,
  type ChildSettings,
  type Classroom,
  type Consent,
  type Drawing,
  type Reward,
  type Session,
  type SpeechTrial,
  type SusResponse,
} from './types';

const now = () => new Date().toISOString();
/** Desenhos guardados por criança (os mais antigos saem). */
export const MAX_DESENHOS = 30;

/** Data local (AAAA-MM-DD) de um instante ISO — para "dias em que eu brinquei". */
export function localDay(iso: string): string {
  const d = new Date(iso);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

const PSEUDO_ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function newPseudonym(): string {
  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  return 'C-' + Array.from(bytes, (b) => PSEUDO_ALFABETO[b % PSEUDO_ALFABETO.length]).join('');
}

export type NewChildInput = Pick<Child, 'nickname' | 'avatar' | 'ageBand' | 'tratamento'> & {
  guardianId?: string | null;
  demo?: boolean;
};

export const repo = {
  // ---------- Crianças ----------
  async listChildren(): Promise<Child[]> {
    const db = await getDB();
    const all = await db.getAll('children');
    return all.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },

  async getChild(id: string): Promise<Child | undefined> {
    return (await getDB()).get('children', id);
  },

  async createChild(input: NewChildInput, settings?: Partial<ChildSettings>): Promise<Child> {
    const db = await getDB();
    const t = now();
    const child: Child = {
      id: uid(),
      nickname: input.nickname.trim(),
      avatar: input.avatar,
      ageBand: input.ageBand,
      tratamento: input.tratamento,
      pseudonym: newPseudonym(),
      guardianId: input.guardianId ?? null,
      demo: input.demo ?? false,
      createdAt: t,
      updatedAt: t,
      synced: 0,
    };
    const tx = db.transaction(['children', 'settings'], 'readwrite');
    await tx.objectStore('children').put(child);
    await tx.objectStore('settings').put({ ...defaultSettings(child.id), ...settings, childId: child.id });
    await tx.done;
    return child;
  },

  async updateChild(child: Child): Promise<Child> {
    const updated = { ...child, nickname: child.nickname.trim(), updatedAt: now(), synced: 0 as const };
    await (await getDB()).put('children', updated);
    return updated;
  },

  /** Exclui a criança e TODOS os dados dela (direito do responsável — LGPD). */
  async deleteChild(childId: string): Promise<void> {
    const db = await getDB();
    const tx = db.transaction(
      [
        'children',
        'settings',
        'sessions',
        'attempts',
        'speech',
        'skillProgress',
        'rewards',
        'drawings',
        'classrooms',
      ],
      'readwrite',
    );
    await tx.objectStore('children').delete(childId);
    await tx.objectStore('settings').delete(childId);
    for (const store of ['sessions', 'attempts', 'speech', 'skillProgress', 'rewards', 'drawings'] as const) {
      const idx = tx.objectStore(store).index('childId');
      let cursor = await idx.openCursor(IDBKeyRange.only(childId));
      while (cursor) {
        await cursor.delete();
        cursor = await cursor.continue();
      }
    }
    const classrooms = await tx.objectStore('classrooms').getAll();
    for (const c of classrooms) {
      if (c.childIds.includes(childId)) {
        await tx
          .objectStore('classrooms')
          .put({ ...c, childIds: c.childIds.filter((id) => id !== childId), synced: 0 });
      }
    }
    await tx.done;
    // Marcas locais da criança (amigos já vistos, rotina do dia...).
    const meta = await db.getAllKeys('meta');
    for (const k of meta) if (String(k).endsWith(`:${childId}`)) await db.delete('meta', k);
    await repo.queueDeletion('child', childId);
  },

  // ---------- Configurações ----------
  async getSettings(childId: string): Promise<ChildSettings> {
    return migrateSettings(childId, await (await getDB()).get('settings', childId));
  },

  async saveSettings(settings: ChildSettings): Promise<ChildSettings> {
    const s = { ...settings, updatedAt: now(), synced: 0 as const };
    await (await getDB()).put('settings', s);
    return s;
  },

  // ---------- Sessões ----------
  async saveSession(session: Session): Promise<void> {
    await (await getDB()).put('sessions', { ...session, synced: 0 });
  },

  async getSession(id: string) {
    return (await getDB()).get('sessions', id);
  },

  async listSessions(childId: string): Promise<Session[]> {
    const list = await (await getDB()).getAllFromIndex('sessions', 'childId', childId);
    return list.sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  },

  async listAllSessions(): Promise<Session[]> {
    return (await getDB()).getAll('sessions');
  },

  /** Sessões que ficaram "em andamento" (app fechado no meio) viram abandonadas. */
  async closeStaleSessions(exceptId?: string): Promise<number> {
    const db = await getDB();
    const all = await db.getAll('sessions');
    let n = 0;
    for (const s of all) {
      if (s.status === 'em_andamento' && s.id !== exceptId) {
        await db.put('sessions', {
          ...s,
          status: 'abandonada',
          endedAt: s.endedAt ?? now(),
          abandonedAtIndex: s.abandonedAtIndex ?? s.completedCount,
          abandonedActivityId: s.abandonedActivityId ?? s.activityIds?.[s.completedCount] ?? null,
          synced: 0,
        });
        n++;
      }
    }
    return n;
  },

  // ---------- Tentativas ----------
  async addAttempt(a: Omit<Attempt, 'id' | 'createdAt' | 'synced'>): Promise<Attempt> {
    const attempt: Attempt = { ...a, id: uid(), createdAt: now(), synced: 0 };
    await (await getDB()).put('attempts', attempt);
    return attempt;
  },

  async listAttempts(childId: string): Promise<Attempt[]> {
    const list = await (await getDB()).getAllFromIndex('attempts', 'childId', childId);
    return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },

  async listSessionAttempts(sessionId: string): Promise<Attempt[]> {
    return (await getDB()).getAllFromIndex('attempts', 'sessionId', sessionId);
  },

  async listAllAttempts(): Promise<Attempt[]> {
    return (await getDB()).getAll('attempts');
  },

  // ---------- Fala (só números; nenhum som é gravado) ----------
  async addSpeechTrial(t: Omit<SpeechTrial, 'id' | 'createdAt' | 'synced'>): Promise<SpeechTrial> {
    const trial: SpeechTrial = { ...t, id: uid(), createdAt: now(), synced: 0 };
    await (await getDB()).put('speech', trial);
    return trial;
  },

  async listSpeechTrials(childId: string): Promise<SpeechTrial[]> {
    const list = await (await getDB()).getAllFromIndex('speech', 'childId', childId);
    return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },

  async listAllSpeechTrials(): Promise<SpeechTrial[]> {
    return (await getDB()).getAll('speech');
  },

  // ---------- Progresso por habilidade ----------
  async getProgressMap(childId: string): Promise<Record<string, SkillProgress>> {
    const list = await (await getDB()).getAllFromIndex('skillProgress', 'childId', childId);
    return Object.fromEntries(list.map((p) => [p.skill, p]));
  },

  async getProgress(childId: string, skill: string): Promise<SkillProgress> {
    return (await (await getDB()).get('skillProgress', [childId, skill])) ?? newSkillProgress(childId, skill);
  },

  async saveProgress(p: SkillProgress): Promise<void> {
    await (await getDB()).put('skillProgress', { ...p, synced: 0 });
  },

  // ---------- Recompensas ----------
  async addReward(r: Omit<Reward, 'id' | 'createdAt' | 'synced'>): Promise<Reward> {
    const reward: Reward = { ...r, id: uid(), createdAt: now(), synced: 0 };
    await (await getDB()).put('rewards', reward);
    return reward;
  },

  async listRewards(childId: string): Promise<Reward[]> {
    return (await getDB()).getAllFromIndex('rewards', 'childId', childId);
  },

  // ---------- Desenhos (só no aparelho) ----------
  /** Desenhos da criança, o mais novo primeiro. */
  async listDrawings(childId: string): Promise<Drawing[]> {
    const list = await (await getDB()).getAllFromIndex('drawings', 'childId', childId);
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  /** Guarda um desenho; mantém só os `MAX_DESENHOS` mais novos de cada criança. */
  async saveDrawing(childId: string, image: string): Promise<Drawing> {
    const drawing: Drawing = { id: uid(), childId, image, createdAt: now() };
    const db = await getDB();
    await db.put('drawings', drawing);
    const antigos = (await repo.listDrawings(childId)).slice(MAX_DESENHOS);
    for (const d of antigos) await db.delete('drawings', d.id);
    return drawing;
  },

  // ---------- Derivados ----------
  /** Dias (AAAA-MM-DD) com pelo menos uma atividade feita. Só acumula, nunca zera. */
  async playDays(childId: string): Promise<string[]> {
    const attempts = await repo.listAttempts(childId);
    return [...new Set(attempts.map((a) => localDay(a.createdAt)))].sort();
  },

  async completedPhaseIds(childId: string): Promise<Set<string>> {
    const sessions = await repo.listSessions(childId);
    return new Set(sessions.filter((s) => s.status === 'concluida').map((s) => s.phaseId));
  },

  /** Tempo jogado hoje (ms), para o limite diário opcional. */
  async todayPlayMs(childId: string, today = new Date()): Promise<number> {
    const day = localDay(today.toISOString());
    const sessions = await repo.listSessions(childId);
    return sessions
      .filter((s) => localDay(s.startedAt) === day)
      .reduce((sum, s) => {
        const end = s.endedAt
          ? new Date(s.endedAt).getTime()
          : Math.min(Date.now(), new Date(s.startedAt).getTime() + 30 * 60_000);
        return sum + Math.max(0, end - new Date(s.startedAt).getTime());
      }, 0);
  },

  // ---------- Consentimento, turmas, SUS, meta ----------
  async addConsent(c: Omit<Consent, 'id' | 'acceptedAt' | 'synced'>): Promise<Consent> {
    const consent: Consent = { ...c, id: uid(), acceptedAt: now(), synced: 0 };
    await (await getDB()).put('consents', consent);
    return consent;
  },

  /** Consentimentos em ordem de aceite (o último vale). */
  async listConsents(): Promise<Consent[]> {
    const all = await (await getDB()).getAll('consents');
    return all.sort((a, b) => a.acceptedAt.localeCompare(b.acceptedAt));
  },

  /** Consentimento em vigor para a versão do termo (o mais recente). */
  async currentConsent(version: string): Promise<Consent | null> {
    return (await repo.listConsents()).filter((c) => c.version === version).at(-1) ?? null;
  },

  async listClassrooms(): Promise<Classroom[]> {
    return (await getDB()).getAll('classrooms');
  },

  async saveClassroom(c: Classroom): Promise<void> {
    await (await getDB()).put('classrooms', { ...c, synced: 0 });
  },

  async deleteClassroom(id: string): Promise<void> {
    await (await getDB()).delete('classrooms', id);
    await repo.queueDeletion('classroom', id);
  },

  async addSus(r: Omit<SusResponse, 'id' | 'createdAt' | 'synced'>): Promise<SusResponse> {
    const resp: SusResponse = { ...r, id: uid(), createdAt: now(), synced: 0 };
    await (await getDB()).put('sus', resp);
    return resp;
  },

  async listSus(): Promise<SusResponse[]> {
    return (await getDB()).getAll('sus');
  },

  async getMeta<T>(key: string): Promise<T | undefined> {
    return (await (await getDB()).get('meta', key))?.value as T | undefined;
  },

  async setMeta(key: string, value: unknown): Promise<void> {
    await (await getDB()).put('meta', { key, value });
  },

  async deleteMeta(key: string): Promise<void> {
    await (await getDB()).delete('meta', key);
  },

  /** Exclusões que ainda precisam ser repetidas no Supabase. */
  async queueDeletion(kind: 'child' | 'classroom', id: string): Promise<void> {
    const list = (await repo.getMeta<{ kind: string; id: string }[]>('pendingDeletes')) ?? [];
    await repo.setMeta('pendingDeletes', [...list, { kind, id }]);
  },
};
