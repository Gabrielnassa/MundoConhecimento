/**
 * Banco local no navegador (IndexedDB). É a fonte principal dos dados:
 * a criança joga sem internet e tudo é sincronizado depois (se houver Supabase).
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { SkillProgress } from '@/engine/adaptation';
import type {
  Attempt,
  Child,
  ChildSettings,
  Classroom,
  Consent,
  Drawing,
  Reward,
  Session,
  SpeechTrial,
  SusResponse,
} from './types';

export const DB_NAME = 'mundo-do-conhecimento';
export const DB_VERSION = 3;

export interface MundoDB extends DBSchema {
  children: { key: string; value: Child };
  settings: { key: string; value: ChildSettings };
  sessions: { key: string; value: Session; indexes: { childId: string; synced: number } };
  attempts: { key: string; value: Attempt; indexes: { childId: string; sessionId: string; synced: number } };
  /** Tentativas de fala (versão 2 do banco). */
  speech: {
    key: string;
    value: SpeechTrial;
    indexes: { childId: string; sessionId: string; synced: number };
  };
  skillProgress: { key: [string, string]; value: SkillProgress; indexes: { childId: string } };
  rewards: { key: string; value: Reward; indexes: { childId: string } };
  /** Desenhos (versão 3 do banco). Só no aparelho. */
  drawings: { key: string; value: Drawing; indexes: { childId: string } };
  consents: { key: string; value: Consent };
  classrooms: { key: string; value: Classroom };
  sus: { key: string; value: SusResponse };
  meta: { key: string; value: { key: string; value: unknown } };
}

export type StoreName =
  | 'children'
  | 'settings'
  | 'sessions'
  | 'attempts'
  | 'speech'
  | 'skillProgress'
  | 'rewards'
  | 'drawings'
  | 'consents'
  | 'classrooms'
  | 'sus'
  | 'meta';

let dbPromise: Promise<IDBPDatabase<MundoDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<MundoDB>> {
  if (!dbPromise) {
    dbPromise = openDB<MundoDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore('children', { keyPath: 'id' });
          db.createObjectStore('settings', { keyPath: 'childId' });
          const sessions = db.createObjectStore('sessions', { keyPath: 'id' });
          sessions.createIndex('childId', 'childId');
          sessions.createIndex('synced', 'synced');
          const attempts = db.createObjectStore('attempts', { keyPath: 'id' });
          attempts.createIndex('childId', 'childId');
          attempts.createIndex('sessionId', 'sessionId');
          attempts.createIndex('synced', 'synced');
          const sp = db.createObjectStore('skillProgress', { keyPath: ['childId', 'skill'] });
          sp.createIndex('childId', 'childId');
          const rewards = db.createObjectStore('rewards', { keyPath: 'id' });
          rewards.createIndex('childId', 'childId');
          db.createObjectStore('consents', { keyPath: 'id' });
          db.createObjectStore('classrooms', { keyPath: 'id' });
          db.createObjectStore('sus', { keyPath: 'id' });
          db.createObjectStore('meta', { keyPath: 'key' });
        }
        if (oldVersion < 2) {
          const speech = db.createObjectStore('speech', { keyPath: 'id' });
          speech.createIndex('childId', 'childId');
          speech.createIndex('sessionId', 'sessionId');
          speech.createIndex('synced', 'synced');
        }
        if (oldVersion < 3) {
          db.createObjectStore('drawings', { keyPath: 'id' }).createIndex('childId', 'childId');
        }
      },
    });
  }
  return dbPromise;
}

/** Só para testes: fecha e apaga o banco. */
export async function resetDBForTests() {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
  await new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  });
}
