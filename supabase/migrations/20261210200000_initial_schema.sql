create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  content text not null check (char_length(btrim(content)) between 1 and 2000),
  access_code_hash text not null unique,
  author_token_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  content text not null check (char_length(btrim(content)) between 1 and 1000),
  responder_token_hash text not null,
  created_at timestamptz not null default now(),
  constraint responses_one_per_visitor unique (post_id, responder_token_hash)
);

create index if not exists posts_created_at_idx on public.posts (created_at);
create index if not exists responses_post_id_created_at_idx on public.responses (post_id, created_at);

alter table public.posts enable row level security;
alter table public.responses enable row level security;

revoke all on table public.posts from anon, authenticated;
revoke all on table public.responses from anon, authenticated;
grant all on table public.posts, public.responses to service_role;

create or replace function public.next_available_post(p_visitor_hash text)
returns table (id uuid, content text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.content
  from public.posts as p
  where p.author_token_hash <> p_visitor_hash
    and not exists (
      select 1
      from public.responses as r
      where r.post_id = p.id
        and r.responder_token_hash = p_visitor_hash
    )
  order by p.created_at asc
  limit 1;
$$;

revoke all on function public.next_available_post(text) from public, anon, authenticated;
grant execute on function public.next_available_post(text) to service_role;

create or replace function public.prevent_self_response()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.posts as p
    where p.id = new.post_id
      and p.author_token_hash = new.responder_token_hash
  ) then
    raise exception using
      errcode = '23514',
      message = 'A post author cannot respond to their own post.';
  end if;

  return new;
end;
$$;

revoke all on function public.prevent_self_response() from public, anon, authenticated;

drop trigger if exists responses_prevent_self_response
on public.responses;

create trigger responses_prevent_self_response
before insert on public.responses
for each row
execute function public.prevent_self_response();
