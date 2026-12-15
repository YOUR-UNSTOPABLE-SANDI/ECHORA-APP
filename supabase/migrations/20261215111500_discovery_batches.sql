create or replace function public.next_available_posts(
  p_visitor_hash text,
  p_excluded_post_ids uuid[] default '{}'::uuid[]
)
returns table (id uuid, content text)
language sql
volatile
security definer
set search_path = ''
as $$
  select p.id, p.content
  from public.posts as p
  where p.author_token_hash <> p_visitor_hash
    and not (p.id = any(coalesce(p_excluded_post_ids, '{}'::uuid[])))
    and not exists (
      select 1
      from public.responses as r
      where r.post_id = p.id
        and r.responder_token_hash = p_visitor_hash
    )
  order by random()
  limit 5;
$$;

revoke all on function public.next_available_posts(text, uuid[])
  from public, anon, authenticated;
grant execute on function public.next_available_posts(text, uuid[])
  to service_role;
