begin;

drop function if exists public.next_available_posts(text, uuid[]);

create function public.next_available_posts(
  p_session_token text,
  p_exclude_ids uuid[] default '{}'::uuid[]
)
returns table (
  id uuid,
  content text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    p.id,
    p.content,
    p.created_at
  from public.posts p
  where p.id <> all(coalesce(p_exclude_ids, '{}'::uuid[]))
  order by p.created_at desc
  limit 10;
$$;

revoke all on function public.next_available_posts(text, uuid[]) from public;
grant execute on function public.next_available_posts(text, uuid[]) to authenticated, service_role;

commit;