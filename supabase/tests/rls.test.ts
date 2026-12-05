// @vitest-environment node
/**
 * Testa as políticas de RLS do Supabase num Postgres de verdade (PGlite, em
 * memória). Simula o `auth` do Supabase: auth.users, auth.uid() e os papéis
 * anon/authenticated.
 */
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MIGRATIONS = ['0001_schema.sql', '0002_fala.sql'].map((f) =>
  readFileSync(fileURLToPath(new URL(`../migrations/${f}`, import.meta.url)), 'utf8'),
);

const SHIM = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}'::jsonb);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant execute on function auth.uid() to anon, authenticated;
`;

const MAE = '11111111-1111-4111-8111-111111111111';
const PAI = '22222222-2222-4222-8222-222222222222';
const PROF = '33333333-3333-4333-8333-333333333333';
const GABI = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const TEO = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const TURMA = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const SESSAO = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

let db: PGlite;

/** Roda SQL como um usuário logado (ou anônimo, com uid null). */
async function as<T = Record<string, unknown>>(uid: string | null, sql: string, params: unknown[] = []) {
  await db.exec('reset role');
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? '']);
  await db.exec(`set role ${uid ? 'authenticated' : 'anon'}`);
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec('reset role');
  }
}

const child = (id: string, nick: string, pseudo: string) =>
  `insert into public.children (id, nickname, avatar, age_band, pseudonym) values ('${id}', '${nick}', 'leao', '6-7', '${pseudo}')`;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SHIM);
  for (const m of MIGRATIONS) await db.exec(m);
  await db.exec(`insert into auth.users (id, raw_user_meta_data) values
    ('${MAE}', '{}'), ('${PAI}', '{}'), ('${PROF}', '{"role":"professor"}')`);
  await as(MAE, child(GABI, 'Gabi', 'C-GAB1'));
  await as(PAI, child(TEO, 'Teo', 'C-TEO1'));
  await as(
    PROF,
    `insert into public.classrooms (id, name, invite_code) values ('${TURMA}', 'Turma do Sol', 'SOL123')`,
  );
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe('RLS do Supabase', () => {
  it('cria o perfil com o papel do cadastro', async () => {
    const rows = await as<{ role: string }>(PROF, 'select role from public.profiles');
    expect(rows).toEqual([{ role: 'professor' }]);
  });

  it('responsável só vê as próprias crianças', async () => {
    const mae = await as<{ nickname: string }>(MAE, 'select nickname from public.children');
    expect(mae.map((r) => r.nickname)).toEqual(['Gabi']);
    const pai = await as<{ nickname: string }>(PAI, 'select nickname from public.children');
    expect(pai.map((r) => r.nickname)).toEqual(['Teo']);
  });

  it('visitante sem login não vê nada', async () => {
    await expect(as(null, 'select * from public.children')).rejects.toThrow();
  });

  it('não dá para cadastrar criança em nome de outro adulto', async () => {
    await expect(
      as(
        MAE,
        `insert into public.children (id, guardian_id, nickname, avatar, age_band, pseudonym)
         values (gen_random_uuid(), '${PAI}', 'Intrusa', 'gato', '4-5', 'C-XXX1')`,
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it('professor não vê a criança antes de o responsável usar o código da turma', async () => {
    expect(await as(PROF, 'select id from public.children')).toEqual([]);
    await expect(as(PROF, `select public.join_classroom('SOL123', '${GABI}')`)).rejects.toThrow(
      /responsável/,
    );
  });

  it('depois do código, o professor lê (mas não altera nem apaga) a criança', async () => {
    await as(MAE, `select public.join_classroom('sol123', '${GABI}')`);
    const rows = await as<{ nickname: string }>(PROF, 'select nickname from public.children');
    expect(rows.map((r) => r.nickname)).toEqual(['Gabi']);
    // update/delete sem permissão simplesmente não afetam linhas
    await as(PROF, `update public.children set nickname = 'Mudou' where id = '${GABI}'`);
    await as(PROF, `delete from public.children where id = '${GABI}'`);
    const still = await as<{ nickname: string }>(MAE, 'select nickname from public.children');
    expect(still.map((r) => r.nickname)).toEqual(['Gabi']);
  });

  it('o tablet da escola (professor) registra brincadeiras da criança da turma', async () => {
    await as(
      PROF,
      `insert into public.sessions (id, child_id, trail, phase_id, started_at, planned_count, status)
       values ('${SESSAO}', '${GABI}', 'numeros', 'contar-5', now(), 5, 'em_andamento')`,
    );
    await as(
      PROF,
      `insert into public.attempts (id, session_id, child_id, activity_id, activity_type, skill, trail, support_level, result, created_at)
       values (gen_random_uuid(), '${SESSAO}', '${GABI}', 'nu-contar-001', 'count-tap', 'contar-ate-5', 'numeros', 2, 'correct', now())`,
    );
    const mine = await as(MAE, 'select id from public.attempts');
    expect(mine).toHaveLength(1);
    // Fala: só números e o alvo do treino (nenhum áudio).
    await as(
      PROF,
      `insert into public.speech_trials (id, session_id, child_id, activity_id, kind, skill, trail, support_level, target, phonemes, source, mic_on, sound_ms, created_at)
       values (gen_random_uuid(), '${SESSAO}', '${GABI}', 'fa-som-a', 'sound', 'sons', 'falar', 1, 'aaa', '{a}', 'microfone', true, 1200, now())`,
    );
    expect(await as(MAE, 'select target from public.speech_trials')).toEqual([{ target: 'aaa' }]);
    // mas não para a criança de fora da turma
    await expect(
      as(
        PROF,
        `insert into public.sessions (id, child_id, trail, phase_id, started_at, planned_count, status)
         values (gen_random_uuid(), '${TEO}', 'numeros', 'contar-5', now(), 5, 'em_andamento')`,
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it('outro responsável não vê tentativas nem a turma', async () => {
    expect(await as(PAI, 'select id from public.attempts')).toEqual([]);
    expect(await as(PAI, 'select id from public.speech_trials')).toEqual([]);
    expect(await as(PAI, 'select id from public.classrooms')).toEqual([]);
    await expect(
      as(
        PAI,
        `insert into public.speech_trials (id, session_id, child_id, activity_id, kind, skill, trail, support_level, target, source, created_at)
         values (gen_random_uuid(), '${SESSAO}', '${GABI}', 'x', 'sound', 'sons', 'falar', 1, 'aaa', 'toque', now())`,
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it('configurações: só o responsável muda', async () => {
    await expect(
      as(PROF, `insert into public.child_settings (child_id, data) values ('${GABI}', '{}')`),
    ).rejects.toThrow(/row-level security/);
    await as(
      MAE,
      `insert into public.child_settings (child_id, data) values ('${GABI}', '{"maxOptions":2}')`,
    );
    expect(await as(PROF, 'select data from public.child_settings')).toEqual([{ data: { maxOptions: 2 } }]);
  });

  it('apagar a criança apaga tudo dela (direito do responsável)', async () => {
    await as(MAE, `delete from public.children where id = '${GABI}'`);
    await db.exec('reset role');
    const left = await db.query<{ n: number }>(
      `select (select count(*) from public.attempts)::int + (select count(*) from public.sessions)::int
        + (select count(*) from public.speech_trials)::int
        + (select count(*) from public.classroom_children)::int + (select count(*) from public.child_settings)::int as n`,
    );
    expect(left.rows[0]?.n).toBe(0);
  });
});
