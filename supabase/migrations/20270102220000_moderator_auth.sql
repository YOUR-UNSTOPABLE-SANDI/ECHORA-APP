begin;

create table if not exists public.moderator_auth_challenges (
  id uuid primary key,
  code_hash text not null check (code_hash ~ '^[a-f0-9]{64}$'),
  attempts smallint not null default 0 check (attempts between 0 and 5),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists moderator_auth_challenges_expiry_idx
  on public.moderator_auth_challenges (expires_at);

create table if not exists public.moderator_sessions (
  token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists moderator_sessions_expiry_idx
  on public.moderator_sessions (expires_at);

alter table public.moderator_auth_challenges enable row level security;
alter table public.moderator_auth_challenges force row level security;
alter table public.moderator_sessions enable row level security;
alter table public.moderator_sessions force row level security;

revoke all on table public.moderator_auth_challenges, public.moderator_sessions
  from public, anon, authenticated;
grant all on table public.moderator_auth_challenges, public.moderator_sessions
  to service_role;

create or replace function public.consume_moderator_auth_code(
  p_challenge_id uuid,
  p_code_hash text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_challenge public.moderator_auth_challenges%rowtype;
  v_valid boolean;
begin
  if p_challenge_id is null or p_code_hash is null
    or p_code_hash !~ '^[a-f0-9]{64}$' then
    return false;
  end if;

  select *
  into v_challenge
  from public.moderator_auth_challenges
  where id = p_challenge_id
  for update;

  if not found
    or v_challenge.expires_at <= clock_timestamp()
    or v_challenge.consumed_at is not null
    or v_challenge.attempts >= 5 then
    return false;
  end if;

  v_valid := v_challenge.code_hash = p_code_hash;
  update public.moderator_auth_challenges
  set attempts = attempts + 1,
      consumed_at = case when v_valid then clock_timestamp() else consumed_at end
  where id = p_challenge_id;

  return v_valid;
end;
$$;

revoke all on function public.consume_moderator_auth_code(uuid, text)
  from public, anon, authenticated;
grant execute on function public.consume_moderator_auth_code(uuid, text)
  to service_role;

commit;
