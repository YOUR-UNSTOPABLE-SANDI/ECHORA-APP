create table if not exists public.rate_limit_buckets (
  key_hash text not null check (key_hash ~ '^[a-f0-9]{64}$'),
  action text not null check (action in ('create-post', 'next-post', 'respond', 'retrieve')),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  expires_at timestamptz not null,
  primary key (key_hash, action)
);

create index if not exists rate_limit_buckets_expires_at_idx
  on public.rate_limit_buckets (expires_at);

alter table public.rate_limit_buckets enable row level security;
revoke all on table public.rate_limit_buckets from anon, authenticated;
grant all on table public.rate_limit_buckets to service_role;

create or replace function public.consume_rate_limit(
  p_key_hash text,
  p_action text,
  p_max_requests integer,
  p_window_seconds integer
)
returns table (allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_window_start timestamptz;
  v_request_count integer;
  v_retry_after integer;
begin
  if p_key_hash !~ '^[a-f0-9]{64}$'
    or p_action not in ('create-post', 'next-post', 'respond', 'retrieve')
    or p_max_requests < 1
    or p_window_seconds < 1 then
    raise exception using
      errcode = '22023',
      message = 'Invalid rate limit parameters.';
  end if;

  v_window_start := to_timestamp(
    floor(extract(epoch from v_now) / p_window_seconds) * p_window_seconds
  );

  with expired as (
    select ctid
    from public.rate_limit_buckets
    where expires_at < v_now
    order by expires_at
    limit 100
    for update skip locked
  )
  delete from public.rate_limit_buckets as buckets
  using expired
  where buckets.ctid = expired.ctid;

  insert into public.rate_limit_buckets (
    key_hash,
    action,
    window_started_at,
    request_count,
    expires_at
  )
  values (
    p_key_hash,
    p_action,
    v_window_start,
    1,
    v_window_start + make_interval(secs => p_window_seconds)
  )
  on conflict (key_hash, action) do update
  set
    window_started_at = excluded.window_started_at,
    request_count = case
      when rate_limit_buckets.window_started_at = excluded.window_started_at
        then least(rate_limit_buckets.request_count + 1, 2147483647)
      else 1
    end,
    expires_at = excluded.expires_at
  returning request_count into v_request_count;

  v_retry_after := greatest(
    1,
    ceil(extract(epoch from (
      v_window_start + make_interval(secs => p_window_seconds) - v_now
    )))::integer
  );

  return query
  select
    v_request_count <= p_max_requests,
    case when v_request_count > p_max_requests then v_retry_after else 0 end;
end;
$$;

revoke all on function public.consume_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, text, integer, integer)
  to service_role;
