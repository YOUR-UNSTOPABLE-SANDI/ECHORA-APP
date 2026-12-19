create or replace function public.consume_rate_limit_v2(
  p_key_hash text,
  p_action text,
  p_max_requests integer,
  p_window_seconds integer,
  p_challenge_after integer,
  p_challenge_verified boolean
)
returns table (allowed boolean, challenge_required boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_window_start timestamptz;
  v_request_count integer;
  v_challenge_required boolean := false;
  v_allowed boolean;
  v_retry_after integer := 0;
begin
  if p_key_hash is null
    or p_key_hash !~ '^[a-f0-9]{64}$'
    or p_action is null
    or p_action not in ('create-post', 'next-post', 'respond', 'retrieve')
    or p_max_requests is null
    or p_max_requests < 1
    or p_window_seconds is null
    or p_window_seconds < 1
    or p_challenge_verified is null
    or (p_challenge_after is not null and (p_challenge_after < 1 or p_challenge_after >= p_max_requests)) then
    raise exception using
      errcode = '22023',
      message = 'Invalid rate limit parameters.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_key_hash || ':' || p_action, 0));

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

  select buckets.request_count
  into v_request_count
  from public.rate_limit_buckets as buckets
  where buckets.key_hash = p_key_hash
    and buckets.action = p_action
    and buckets.window_started_at = v_window_start
  for update;

  v_request_count := coalesce(v_request_count, 0);

  if v_request_count >= p_max_requests then
    v_allowed := false;
  elsif p_challenge_after is not null
    and not p_challenge_verified
    and v_request_count >= p_challenge_after then
    v_challenge_required := true;
    v_allowed := true;
  else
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

    v_allowed := v_request_count <= p_max_requests;
  end if;

  if not v_allowed then
    v_retry_after := greatest(
      1,
      ceil(extract(epoch from (
        v_window_start + make_interval(secs => p_window_seconds) - v_now
      )))::integer
    );
  end if;

  return query
  select v_allowed, v_challenge_required, v_retry_after;
end;
$$;

revoke all on function public.consume_rate_limit_v2(text, text, integer, integer, integer, boolean)
  from public, anon, authenticated;
grant execute on function public.consume_rate_limit_v2(text, text, integer, integer, integer, boolean)
  to service_role;

alter table public.posts force row level security;
alter table public.responses force row level security;
alter table public.rate_limit_buckets force row level security;

do $$
begin
  if to_regclass('cron.job') is null then
    raise notice 'pg_cron is not enabled; expired rate-limit rows will be cleaned during API requests.';
    return;
  end if;

  perform cron.schedule(
    'echora-rate-limit-expired-cleanup',
    '0 * * * *',
    'delete from public.rate_limit_buckets where expires_at <= now()'
  );
end
$$;
