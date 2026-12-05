-- Fala (lugar "Falar" e "Agora fale!"), inspirada no SofiaFala (USP).
-- Guarda SÓ o resultado de cada tentativa: o alvo do treino (ex.: "pa"),
-- números que o microfone mediu NO APARELHO (tempo de som, pedacinhos) e a
-- marcação do adulto. Nenhum áudio é gravado nem enviado.

create table public.speech_trials (
  id uuid primary key,
  session_id uuid not null references public.sessions (id) on delete cascade,
  child_id uuid not null references public.children (id) on delete cascade,
  activity_id text not null,
  kind text not null,
  skill text not null,
  trail text not null,
  support_level smallint not null check (support_level between 1 and 4),
  target text not null check (char_length(target) <= 80),
  phonemes text[] not null default '{}',
  source text not null check (source in ('microfone', 'toque')),
  mic_on boolean not null default false,
  sound_ms integer check (sound_ms >= 0),
  longest_ms integer check (longest_ms >= 0),
  voiced_ms integer check (voiced_ms >= 0),
  bursts smallint check (bursts >= 0),
  rating text check (rating in ('conseguiu', 'com_ajuda', 'ainda_nao')),
  created_at timestamptz not null
);
create index speech_trials_child_idx on public.speech_trials (child_id);
create index speech_trials_session_idx on public.speech_trials (session_id);

alter table public.speech_trials enable row level security;

-- Igual às tentativas: quem vê a criança (responsável ou professor da turma)
-- registra e lê; só o responsável apaga.
create policy speech_select on public.speech_trials
  for select to authenticated using (public.can_see_child(child_id));
create policy speech_insert on public.speech_trials
  for insert to authenticated with check (public.can_see_child(child_id));
create policy speech_update on public.speech_trials
  for update to authenticated using (public.can_see_child(child_id)) with check (public.can_see_child(child_id));
create policy speech_delete on public.speech_trials
  for delete to authenticated using (public.is_guardian_of(child_id));

grant select, insert, update, delete on public.speech_trials to authenticated;
