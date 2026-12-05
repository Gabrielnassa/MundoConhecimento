/**
 * Cópia dos dados deste aparelho (portabilidade — LGPD art. 18). No modo
 * local é o jeito de levar os dados para outro aparelho.
 */
import { getDB, type StoreName } from './db';

const STORES: StoreName[] = [
  'children',
  'settings',
  'sessions',
  'attempts',
  'speech',
  'skillProgress',
  'rewards',
  'drawings',
  'consents',
  'classrooms',
  'sus',
];

export const BACKUP_FORMAT = 'mundo-do-conhecimento/backup@1';

export type Backup = { format: typeof BACKUP_FORMAT; exportedAt: string; data: Record<string, unknown[]> };

export async function exportBackup(): Promise<Backup> {
  const db = await getDB();
  const data: Record<string, unknown[]> = {};
  for (const s of STORES) data[s] = await db.getAll(s as 'children');
  return { format: BACKUP_FORMAT, exportedAt: new Date().toISOString(), data };
}

/** Junta a cópia com o que já existe (não apaga nada). Devolve quantos registros entraram. */
export async function importBackup(raw: unknown): Promise<number> {
  const b = raw as Partial<Backup> | null;
  if (!b || b.format !== BACKUP_FORMAT || typeof b.data !== 'object' || !b.data)
    throw new Error('Este arquivo não é uma cópia do Mundo do Conhecimento.');
  const db = await getDB();
  let n = 0;
  for (const s of STORES) {
    const rows = b.data[s];
    if (!Array.isArray(rows)) continue;
    const tx = db.transaction(s, 'readwrite');
    for (const r of rows) {
      if (r && typeof r === 'object') {
        await tx.store.put({ ...(r as object), synced: 0 } as never);
        n++;
      }
    }
    await tx.done;
  }
  return n;
}
