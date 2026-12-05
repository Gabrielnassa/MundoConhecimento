/**
 * Sincronização offline-first: o IndexedDB é a fonte principal. Registros com
 * `synced = 0` são enviados ao Supabase quando há login e internet; depois
 * baixamos o que existe na nuvem (outro aparelho, tablet da escola).
 *
 * Conflitos: tentativas, sessões e recompensas só são acrescentadas (não há
 * conflito). Criança e configurações: vence a alteração mais recente
 * (`updatedAt`), e alteração local ainda não enviada nunca é sobrescrita.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { getDB, type StoreName } from './db';
import { repo } from './repo';
import { getSupabase } from './supabase';
import * as m from './syncMap';
import type { Child } from './types';

export type SyncResult = {
  status: 'local' | 'sem-login' | 'ok' | 'erro';
  sent: number;
  received: number;
  errors: string[];
  at?: string;
};

type Row = Record<string, unknown>;
type Local = { synced?: 0 | 1 };

const PAGE = 1000;

const isLocalId = (id: string | null | undefined) => !id || id.startsWith('local_');

const sameRecord = (a: object, b: object) => {
  const strip = ({ synced: _s, ...rest }: Local & Record<string, unknown>) => JSON.stringify(rest);
  return strip(a as Record<string, unknown>) === strip(b as Record<string, unknown>);
};

/** Quantos registros ainda não foram para a nuvem. */
export async function pendingCount(): Promise<number> {
  const db = await getDB();
  const stores: StoreName[] = [
    'children',
    'settings',
    'sessions',
    'attempts',
    'speech',
    'skillProgress',
    'rewards',
    'consents',
    'classrooms',
    'sus',
  ];
  let n = 0;
  for (const s of stores) {
    const all = (await db.getAll(s as 'children')) as Local[];
    n += all.filter((r) => r.synced !== 1).length;
  }
  n += ((await repo.getMeta<unknown[]>('pendingDeletes')) ?? []).length;
  return n;
}

/** Marca como enviados só os registros que não mudaram durante o envio. */
async function markSynced(store: StoreName, sent: object[], keyOf: (r: never) => IDBValidKey) {
  const db = await getDB();
  const tx = db.transaction(store, 'readwrite');
  for (const r of sent) {
    const cur = (await tx.store.get(keyOf(r as never) as never)) as object | undefined;
    if (cur && sameRecord(cur, r)) await tx.store.put({ ...cur, synced: 1 } as never);
  }
  await tx.done;
}

async function selectAll(
  build: (from: number, to: number) => PromiseLike<{ data: Row[] | null; error: { message: string } | null }>,
) {
  const out: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await build(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if (!data || data.length < PAGE) return out;
  }
}

export async function syncNow(client?: SupabaseClient | null): Promise<SyncResult> {
  const sb = client === undefined ? await getSupabase() : client;
  if (!sb) return { status: 'local', sent: 0, received: 0, errors: [] };
  const { data: auth } = await sb.auth.getUser();
  const userId = auth.user?.id;
  if (!userId) return { status: 'sem-login', sent: 0, received: 0, errors: [] };

  const errors: string[] = [];
  let sent = 0;
  let received = 0;
  const db = await getDB();
  await repo.setMeta('authUserId', userId);

  // 1) O que foi criado antes do login passa a ser deste adulto.
  for (const c of await db.getAll('children'))
    if (isLocalId(c.guardianId)) await db.put('children', { ...c, guardianId: userId, synced: 0 });
  for (const c of await db.getAll('consents'))
    if (isLocalId(c.guardianId)) await db.put('consents', { ...c, guardianId: userId, synced: 0 });
  for (const c of await db.getAll('classrooms'))
    if (isLocalId(c.teacherId)) await db.put('classrooms', { ...c, teacherId: userId, synced: 0 });

  // 2) Exclusões pendentes (direito de apagar vale também na nuvem).
  const deletes = (await repo.getMeta<{ kind: string; id: string }[]>('pendingDeletes')) ?? [];
  const keep: typeof deletes = [];
  for (const d of deletes) {
    const table = d.kind === 'child' ? 'children' : 'classrooms';
    const { error } = await sb.from(table).delete().eq('id', d.id);
    if (error) {
      keep.push(d);
      errors.push(`apagar ${table}: ${error.message}`);
    }
  }
  await repo.setMeta('pendingDeletes', keep);

  // 3) Envio (na ordem das chaves estrangeiras).
  const children = await db.getAll('children');
  const mine = new Set(children.filter((c) => c.guardianId === userId).map((c) => c.id));
  const known = new Set(children.map((c) => c.id));
  const dirty = <T extends Local>(rows: T[]) => rows.filter((r) => r.synced !== 1);

  async function push<T extends Local>(
    table: string,
    store: StoreName,
    rows: T[],
    toRow: (r: T) => Row,
    keyOf: (r: T) => IDBValidKey,
    onConflict?: string,
  ) {
    if (!rows.length) return;
    const { error } = await sb!.from(table).upsert(rows.map(toRow), onConflict ? { onConflict } : undefined);
    if (error) {
      errors.push(`${table}: ${error.message}`);
      return;
    }
    sent += rows.length;
    await markSynced(store, rows, keyOf as (r: never) => IDBValidKey);
  }

  await push(
    'children',
    'children',
    dirty(children).filter((c) => mine.has(c.id)),
    m.childToRow,
    (c) => c.id,
  );
  await push(
    'child_settings',
    'settings',
    dirty(await db.getAll('settings')).filter((s) => mine.has(s.childId)),
    m.settingsToRow,
    (s) => s.childId,
  );
  await push(
    'sessions',
    'sessions',
    dirty(await db.getAll('sessions')).filter((s) => known.has(s.childId)),
    m.sessionToRow,
    (s) => s.id,
  );
  await push(
    'attempts',
    'attempts',
    dirty(await db.getAll('attempts')).filter((a) => known.has(a.childId)),
    m.attemptToRow,
    (a) => a.id,
  );
  await push(
    'speech_trials',
    'speech',
    dirty(await db.getAll('speech')).filter((t) => known.has(t.childId)),
    m.speechToRow,
    (t) => t.id,
  );
  await push(
    'skill_progress',
    'skillProgress',
    dirty(await db.getAll('skillProgress')).filter((p) => known.has(p.childId)),
    m.progressToRow,
    (p) => [p.childId, p.skill],
    'child_id,skill',
  );
  await push(
    'rewards',
    'rewards',
    dirty(await db.getAll('rewards')).filter((r) => known.has(r.childId)),
    m.rewardToRow,
    (r) => r.id,
  );
  await push(
    'consents',
    'consents',
    dirty(await db.getAll('consents')).filter((c) => c.guardianId === userId),
    m.consentToRow,
    (c) => c.id,
  );
  const classrooms = dirty(await db.getAll('classrooms')).filter((c) => c.teacherId === userId);
  await push('classrooms', 'classrooms', classrooms, m.classroomToRow, (c) => c.id);
  // Crianças deste adulto colocadas numa turma neste aparelho: vínculo pela função segura.
  for (const c of classrooms)
    for (const childId of c.childIds.filter((id) => mine.has(id))) {
      const { error } = await sb.rpc('join_classroom', { p_code: c.inviteCode, p_child: childId });
      if (error) errors.push(`turma: ${error.message}`);
    }
  await push('sus_responses', 'sus', dirty(await db.getAll('sus')), m.susToRow, (s) => s.id);

  // 4) Download do que existe na nuvem.
  try {
    const remoteChildren = await selectAll((a, b) => sb.from('children').select('*').range(a, b));
    for (const r of remoteChildren) {
      const remote = m.childFromRow(r);
      const local = await db.get('children', remote.id);
      if (!local || (local.synced === 1 && remote.updatedAt > local.updatedAt)) {
        await db.put('children', remote);
        received++;
      }
    }
    const ids = remoteChildren.map((r) => String(r.id));
    if (ids.length) {
      const byChild = (table: string) => (a: number, b: number) =>
        sb.from(table).select('*').in('child_id', ids).range(a, b);

      for (const r of await selectAll(byChild('child_settings'))) {
        const remote = m.settingsFromRow(r);
        const local = await db.get('settings', remote.childId);
        if (!local || (local.synced === 1 && remote.updatedAt > local.updatedAt)) {
          await db.put('settings', remote);
          received++;
        }
      }
      for (const r of await selectAll(byChild('sessions'))) {
        const remote = m.sessionFromRow(r);
        const local = await db.get('sessions', remote.id);
        if (!local || local.synced === 1) {
          if (!local || !sameRecord(local, remote)) received++;
          await db.put('sessions', remote);
        }
      }
      for (const r of await selectAll(byChild('attempts'))) {
        const remote = m.attemptFromRow(r);
        if (!(await db.get('attempts', remote.id))) {
          await db.put('attempts', remote);
          received++;
        }
      }
      for (const r of await selectAll(byChild('speech_trials'))) {
        const remote = m.speechFromRow(r);
        if (!(await db.get('speech', remote.id))) {
          await db.put('speech', remote);
          received++;
        }
      }
      for (const r of await selectAll(byChild('rewards'))) {
        const remote = m.rewardFromRow(r);
        if (!(await db.get('rewards', remote.id))) {
          await db.put('rewards', remote);
          received++;
        }
      }
      for (const r of await selectAll(byChild('skill_progress'))) {
        const remote = m.progressFromRow(r);
        const local = await db.get('skillProgress', [remote.childId, remote.skill]);
        if (!local || (local.synced === 1 && remote.updatedAt > local.updatedAt)) {
          await db.put('skillProgress', remote);
          received++;
        }
      }
    }
    for (const r of await selectAll((a, b) => sb.from('consents').select('*').range(a, b))) {
      const remote = m.consentFromRow(r);
      if (!(await db.get('consents', remote.id))) await db.put('consents', remote);
    }
    const links = await selectAll((a, b) => sb.from('classroom_children').select('*').range(a, b));
    for (const r of await selectAll((a, b) => sb.from('classrooms').select('*').range(a, b))) {
      const childIds = links.filter((l) => l.classroom_id === r.id).map((l) => String(l.child_id));
      const remote = m.classroomFromRow(r, childIds);
      const local = await db.get('classrooms', remote.id);
      if (!local || local.synced === 1) await db.put('classrooms', remote);
    }
  } catch (e) {
    errors.push(`download: ${(e as Error).message}`);
  }

  const at = new Date().toISOString();
  await repo.setMeta('lastSync', at);
  return { status: errors.length ? 'erro' : 'ok', sent, received, errors, at };
}

/** Crianças que este adulto pode ver (para a tela de conta). */
export function ownChildren(children: Child[], userId: string) {
  return children.filter((c) => c.guardianId === userId);
}
