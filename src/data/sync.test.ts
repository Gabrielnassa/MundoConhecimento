import type { SupabaseClient } from '@supabase/supabase-js';
import { getDB, resetDBForTests } from './db';
import { startSession } from './gameplay';
import { getGuardianId } from './guardian';
import { repo } from './repo';
import { pendingCount, syncNow } from './sync';
import { attemptFromRow, attemptToRow, childFromRow, childToRow } from './syncMap';

type Row = Record<string, unknown>;

/** Supabase falso, em memória (só o que o sync usa). */
function fakeSupabase(userId: string | null, tables: Record<string, Row[]> = {}) {
  const t = (name: string) => (tables[name] ??= []);
  const keyCols: Record<string, string[]> = {
    child_settings: ['child_id'],
    skill_progress: ['child_id', 'skill'],
  };
  const keyOf = (name: string, r: Row) => (keyCols[name] ?? ['id']).map((k) => String(r[k])).join('|');
  const client = {
    auth: { getUser: async () => ({ data: { user: userId ? { id: userId } : null } }) },
    rpc: async () => ({ data: null, error: null }),
    from(name: string) {
      return {
        upsert: async (rows: Row[]) => {
          for (const r of rows) {
            const list = t(name);
            const i = list.findIndex((x) => keyOf(name, x) === keyOf(name, r));
            if (i >= 0) list[i] = r;
            else list.push(r);
          }
          return { error: null };
        },
        delete: () => ({
          eq: async (col: string, val: unknown) => {
            tables[name] = t(name).filter((r) => r[col] !== val);
            if (name === 'children')
              for (const k of Object.keys(tables)) tables[k] = t(k).filter((r) => r.child_id !== val);
            return { error: null };
          },
        }),
        select: () => {
          let rows = t(name);
          const q = {
            in: (col: string, vals: unknown[]) => {
              rows = rows.filter((r) => vals.includes(r[col]));
              return q;
            },
            range: async (a: number, b: number) => ({ data: rows.slice(a, b + 1), error: null }),
          };
          return q;
        },
      };
    },
  };
  return { client: client as unknown as SupabaseClient, tables };
}

const USER = '11111111-1111-4111-8111-111111111111';

beforeEach(async () => {
  await resetDBForTests();
});

async function seed() {
  const child = await repo.createChild({
    nickname: 'Gabi',
    avatar: 'leao',
    ageBand: '6-7',
    tratamento: 'menina',
    guardianId: await getGuardianId(),
  });
  const session = await startSession({
    childId: child.id,
    trail: 'numeros',
    phaseId: 'contar-5',
    activityIds: ['nu-contar-001'],
  });
  await repo.addAttempt({
    sessionId: session.id,
    childId: child.id,
    activityId: 'nu-contar-001',
    activityType: 'count-tap',
    skill: 'contar-ate-5',
    trail: 'numeros',
    supportLevel: 2,
    result: 'correct',
    errorsBeforeCorrect: 0,
    responseTimeMs: 3200,
    review: false,
  });
  return { child, session };
}

describe('sincronização com o Supabase (opcional)', () => {
  it('sem Supabase configurado: modo local, nada acontece', async () => {
    expect((await syncNow(null)).status).toBe('local');
  });

  it('sem login: não envia nada', async () => {
    await seed();
    const { client, tables } = fakeSupabase(null);
    expect((await syncNow(client)).status).toBe('sem-login');
    expect(tables.children).toBeUndefined();
  });

  it('envia o que foi feito offline e marca como sincronizado', async () => {
    const { child } = await seed();
    expect(await pendingCount()).toBeGreaterThanOrEqual(4);
    const { client, tables } = fakeSupabase(USER);
    const r = await syncNow(client);
    expect(r.status).toBe('ok');
    expect(tables.children).toHaveLength(1);
    expect(tables.children?.[0]).toMatchObject({ id: child.id, guardian_id: USER, nickname: 'Gabi' });
    expect(tables.attempts).toHaveLength(1);
    expect(tables.sessions).toHaveLength(1);
    expect(tables.child_settings).toHaveLength(1);
    expect(await pendingCount()).toBe(0);
    // a criança feita antes do login agora pertence à conta
    expect((await repo.getChild(child.id))?.guardianId).toBe(USER);
  });

  it('outro aparelho baixa as crianças e as brincadeiras', async () => {
    await seed();
    const cloud = fakeSupabase(USER);
    await syncNow(cloud.client);
    await resetDBForTests();
    expect(await repo.listChildren()).toEqual([]);
    const r = await syncNow(fakeSupabase(USER, cloud.tables).client);
    expect(r.received).toBeGreaterThanOrEqual(3);
    const [kid] = await repo.listChildren();
    expect(kid?.nickname).toBe('Gabi');
    expect(await repo.listAttempts(kid!.id)).toHaveLength(1);
  });

  it('mudança local ainda não enviada não é sobrescrita pelo download', async () => {
    const { child } = await seed();
    const cloud = fakeSupabase(USER);
    await syncNow(cloud.client);
    await repo.updateChild({ ...(await repo.getChild(child.id))!, nickname: 'Gabizinha' });
    // nuvem com versão mais antiga
    const old = { ...cloud.tables.children![0]!, nickname: 'Gabi' };
    cloud.tables.children = [old];
    await syncNow(cloud.client);
    expect((await repo.getChild(child.id))?.nickname).toBe('Gabizinha');
    expect(cloud.tables.children?.[0]?.nickname).toBe('Gabizinha');
  });

  it('apagar a criança também apaga na nuvem', async () => {
    const { child } = await seed();
    const cloud = fakeSupabase(USER);
    await syncNow(cloud.client);
    await repo.deleteChild(child.id);
    await syncNow(cloud.client);
    expect(cloud.tables.children).toEqual([]);
    expect(cloud.tables.attempts).toEqual([]);
    expect(await repo.getMeta('pendingDeletes')).toEqual([]);
  });

  it('conversão de linhas ida e volta', async () => {
    const { child } = await seed();
    const c = (await repo.getChild(child.id))!;
    expect(childFromRow(childToRow(c))).toEqual({ ...c, synced: 1 });
    const [a] = await (await getDB()).getAll('attempts');
    expect(attemptFromRow(attemptToRow(a!))).toEqual({ ...a, synced: 1 });
  });
});
