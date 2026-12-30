begin;

-- Reviews now behave like thoughts: a successful Turnstile-protected
-- submission is published immediately. The status columns remain available
-- for future operator takedowns without requiring an approval queue.
update public.reviews
set status = 'published',
    published_at = coalesce(published_at, now())
where status = 'pending';

alter table public.reviews
  alter column status set default 'published';

alter table public.reviews
  alter column published_at set default now();

commit;
