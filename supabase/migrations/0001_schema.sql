-- Mundo do Conhecimento Inclusivo — esquema do Supabase (opcional).
--
-- O app funciona 100% offline (IndexedDB). Este banco só é usado quando o
-- adulto entra com e-mail e senha; aí os dados do aparelho são enviados para cá.
--
-- Privacidade (LGPD art. 14 + ECA Digital):
--   * da criança guardamos só apelido, avatar e faixa de idade;
--   * o responsável vê e altera SÓ as próprias crianças;
--   * o professor só LÊ as crianças que o responsável colocou na turma dele
--     (por código de convite) e pode registrar brincadeiras delas;
--   * apagar a criança apaga tudo dela (on delete cascade).


-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'responsavel' check (role in ('responsavel', 'professor')),
  created_at timestamptz not null default now()
);

create table public.children (
  id uuid primary key,
  guardian_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  avatar text not null,
  age_band text not null check (age_band in ('4-5', '6-7', '8-10', 'outra')),
  tratamento text not null default 'neutro' check (tratamento in ('menino', 'menina', 'neutro')),
  pseudonym text not null unique check (pseudonym ~ '^C-[A-Z0-9]{4,}$'),
  demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index children_guardian_idx on public.children (guardian_id);

create table public.child_settings (
  child_id uuid primary key references public.children (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.sessions (
  id uuid primary key,
  child_id uuid not null references public.children (id) on delete cascade,
  trail text not null,
  phase_id text not null,
  started_at timestamptz not null,
  ended_at timestamptz,
  planned_count smallint not null check (planned_count between 1 and 10),
  activity_ids text[] not null default '{}',
  completed_count smallint not null default 0,
  status text not null check (status in ('em_andamento', 'concluida', 'abandonada')),
  abandoned_at_index smallint,
  abandoned_activity_id text
);
create index sessions_child_idx on public.sessions (child_id);

create table public.attempts (
  id uuid primary key,
  session_id uuid not null references public.sessions (id) on delete cascade,
  child_id uuid not null references public.children (id) on delete cascade,
  activity_id text not null,
  activity_type text not null,
  skill text not null,
  trail text not null,
  support_level smallint not null check (support_level between 1 and 4),
  result text not null check (result in ('correct', 'correct_with_hint', 'demonstrated')),
  errors_before_correct smallint not null default 0,
  response_time_ms integer not null default 0,
  review boolean not null default false,
  created_at timestamptz not null
);
create index attempts_child_idx on public.attempts (child_id);
create index attempts_session_idx on public.attempts (session_id);

create table public.skill_progress (
  child_id uuid not null references public.children (id) on delete cascade,
  skill text not null,
  data jsonb not null,
  primary key (child_id, skill)
);

create table public.rewards (
  id uuid primary key,
  child_id uuid not null references public.children (id) on delete cascade,
  kind text not null check (kind in ('estrela', 'figurinha')),
  ref text not null,
  created_at timestamptz not null
);
create index rewards_child_idx on public.rewards (child_id);

create table public.consents (
  id uuid primary key,
  guardian_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  version text not null,
  accepted_at timestamptz not null,
  research boolean not null default false
);

create table public.classrooms (
  id uuid primary key,
  teacher_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  invite_code text not null unique check (invite_code ~ '^[A-Z0-9]{6}$'),
  assigned_trails text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.classroom_children (
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  child_id uuid not null references public.children (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (classroom_id, child_id)
);
create index classroom_children_child_idx on public.classroom_children (child_id);

create table public.sus_responses (
  id uuid primary key,
  respondent_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  respondent_role text not null check (respondent_role in ('responsavel', 'professor', 'outro')),
  answers smallint[] not null check (array_length(answers, 1) = 10),
  score numeric(5, 1) not null check (score between 0 and 100),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Funções auxiliares (security definer: evitam recursão entre políticas)
-- ---------------------------------------------------------------------------

create or replace function public.is_guardian_of(cid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.children c where c.id = cid and c.guardian_id = auth.uid());
$$;

create or replace function public.is_teacher_of(cid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1
    from public.classroom_children cc
    join public.classrooms cl on cl.id = cc.classroom_id
    where cc.child_id = cid and cl.teacher_id = auth.uid()
  );
$$;

create or replace function public.can_see_child(cid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.is_guardian_of(cid) or public.is_teacher_of(cid);
$$;

-- O responsável coloca a própria criança numa turma pelo código do professor.
create or replace function public.join_classroom(p_code text, p_child uuid)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_class uuid;
begin
  if not public.is_guardian_of(p_child) then
    raise exception 'só o responsável pode colocar a criança na turma';
  end if;
  select id into v_class from public.classrooms where invite_code = upper(trim(p_code));
  if v_class is null then
    raise exception 'código de turma não encontrado';
  end if;
  insert into public.classroom_children (classroom_id, child_id)
  values (v_class, p_child)
  on conflict do nothing;
  return v_class;
end;
$$;

-- Perfil criado junto com a conta (papel vem do cadastro).
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'professor' then 'professor' else 'responsavel' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.child_settings enable row level security;
alter table public.sessions enable row level security;
alter table public.attempts enable row level security;
alter table public.skill_progress enable row level security;
alter table public.rewards enable row level security;
alter table public.consents enable row level security;
alter table public.classrooms enable row level security;
alter table public.classroom_children enable row level security;
alter table public.sus_responses enable row level security;

-- Perfil: cada um vê e muda o seu.
create policy profiles_own on public.profiles
  for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Crianças: responsável faz tudo; professor da turma só lê.
create policy children_select on public.children
  for select to authenticated using (public.can_see_child(id));
create policy children_insert on public.children
  for insert to authenticated with check (guardian_id = auth.uid());
create policy children_update on public.children
  for update to authenticated using (guardian_id = auth.uid()) with check (guardian_id = auth.uid());
create policy children_delete on public.children
  for delete to authenticated using (guardian_id = auth.uid());

-- Configurações: só o responsável muda; o professor pode ler.
create policy settings_select on public.child_settings
  for select to authenticated using (public.can_see_child(child_id));
create policy settings_write on public.child_settings
  for insert to authenticated with check (public.is_guardian_of(child_id));
create policy settings_update on public.child_settings
  for update to authenticated using (public.is_guardian_of(child_id)) with check (public.is_guardian_of(child_id));
create policy settings_delete on public.child_settings
  for delete to authenticated using (public.is_guardian_of(child_id));

-- Brincadeiras (sessões, tentativas, progresso, recompensas): quem vê a criança
-- pode registrar (o tablet da escola, logado como professor, também envia).
-- Apagar: só o responsável.
create policy sessions_select on public.sessions
  for select to authenticated using (public.can_see_child(child_id));
create policy sessions_insert on public.sessions
  for insert to authenticated with check (public.can_see_child(child_id));
create policy sessions_update on public.sessions
  for update to authenticated using (public.can_see_child(child_id)) with check (public.can_see_child(child_id));
create policy sessions_delete on public.sessions
  for delete to authenticated using (public.is_guardian_of(child_id));

create policy attempts_select on public.attempts
  for select to authenticated using (public.can_see_child(child_id));
create policy attempts_insert on public.attempts
  for insert to authenticated with check (public.can_see_child(child_id));
create policy attempts_update on public.attempts
  for update to authenticated using (public.can_see_child(child_id)) with check (public.can_see_child(child_id));
create policy attempts_delete on public.attempts
  for delete to authenticated using (public.is_guardian_of(child_id));

create policy progress_select on public.skill_progress
  for select to authenticated using (public.can_see_child(child_id));
create policy progress_insert on public.skill_progress
  for insert to authenticated with check (public.can_see_child(child_id));
create policy progress_update on public.skill_progress
  for update to authenticated using (public.can_see_child(child_id)) with check (public.can_see_child(child_id));
create policy progress_delete on public.skill_progress
  for delete to authenticated using (public.is_guardian_of(child_id));

create policy rewards_select on public.rewards
  for select to authenticated using (public.can_see_child(child_id));
create policy rewards_insert on public.rewards
  for insert to authenticated with check (public.can_see_child(child_id));
create policy rewards_update on public.rewards
  for update to authenticated using (public.can_see_child(child_id)) with check (public.can_see_child(child_id));
create policy rewards_delete on public.rewards
  for delete to authenticated using (public.is_guardian_of(child_id));

-- Consentimentos: cada responsável só os seus.
create policy consents_own on public.consents
  for all to authenticated using (guardian_id = auth.uid()) with check (guardian_id = auth.uid());

-- Turmas: o professor faz tudo nas suas. Responsável entra só via join_classroom().
create policy classrooms_teacher on public.classrooms
  for all to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

-- Vínculo turma–criança: professor vê/remove os da sua turma; responsável vê/remove os do filho.
create policy cc_select on public.classroom_children
  for select to authenticated using (
    public.is_guardian_of(child_id)
    or exists (select 1 from public.classrooms cl where cl.id = classroom_id and cl.teacher_id = auth.uid())
  );
create policy cc_delete on public.classroom_children
  for delete to authenticated using (
    public.is_guardian_of(child_id)
    or exists (select 1 from public.classrooms cl where cl.id = classroom_id and cl.teacher_id = auth.uid())
  );

-- SUS: cada um envia e vê as próprias respostas.
create policy sus_own on public.sus_responses
  for all to authenticated using (respondent_id = auth.uid()) with check (respondent_id = auth.uid());

-- Visitante sem login não acessa nada.
revoke all on all tables in schema public from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.join_classroom(text, uuid) to authenticated;
