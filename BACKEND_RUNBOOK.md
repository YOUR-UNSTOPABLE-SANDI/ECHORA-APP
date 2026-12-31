# Echora backend runbook

This is the current backend checklist for the static site and its Supabase Edge Function.

## What actually needs backend support

The anonymous thought flow already has its required backend: posts, responses, private access-code retrieval, RLS, rate limits, and optional Turnstile verification.

The newly requested review area is the only new feature that needs persistence. It requires:

1. A `reviews` table so review text, stars, timestamps, and moderation state are durable.
2. Cloudflare Turnstile verification so automated bots cannot post freely.
3. A restricted public-list RPC that returns only `published` rows.
4. Separate rate limits for review submission and public review reads.
5. An operator takedown path for reviews that later violate the guidelines.

The contact form does not require a database. It opens the published security email using `mailto:`. Storing contact messages would require a separate support inbox, retention policy, operator access model, and abuse controls, so it is intentionally not added here.

## Apply the backend changes

From `F:\ECHORA`:

```powershell
npx supabase login
npx supabase link --project-ref eprldbltksksrfnenqis
npx supabase db push --remote
npx supabase functions deploy echora-api
```

The migration order is filename order. The new final migration is:

```text
supabase/migrations/20261230120000_reviews_and_public_review_rpc.sql
```

Do not run `supabase db push` without `--remote` unless Docker Desktop is running and you intentionally want to update the local Supabase stack.

## API ingress

Follow [the ingress rollout steps](./ingress/DEPLOY.md) before deploying an Edge Function that requires the Worker secret.

## Required secrets

The Edge Function needs Supabase's injected `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Configure these custom secrets:

```powershell
npx supabase secrets set APP_ORIGINS="https://askaechora.vercel.app"
npx supabase secrets set TURNSTILE_SECRET_KEY="YOUR_TURNSTILE_SECRET"
```

Preserve any approved preview or local origins when updating `APP_ORIGINS`. Never place the service-role key or Turnstile secret in `config.js`.

## Review lifecycle

The API accepts `submit-review`. After a successful Turnstile check, the review is published immediately, just like a thought. If a later takedown is required, use:

```sql
update public.reviews
set status = 'rejected',
    moderated_at = now(),
    moderation_note = 'Reason for takedown'
where id = 'REVIEW_UUID';
```

Never publish doxxing, threats, personal contact details, medical emergencies, or targeted harassment. Echora is not a crisis service; urgent safety situations must be directed to local emergency services or a qualified crisis line.

## Verification checklist

After deployment:

- Confirm the migration appears in Supabase's migration history.
- Confirm `public.reviews` exists and RLS is forced.
- Confirm `anon` and `authenticated` have no direct table privileges.
- Submit one review through the footer composer and complete Turnstile; verify its status is `published`.
- Verify it appears through `list-reviews` without manual approval.
- Mark a test review as rejected and confirm it is no longer returned.
- Confirm every review submission requires Turnstile and repeated submissions still hit the rate limit.
- Confirm the existing create, discover, respond, and retrieve actions still work.

No backend deployment is complete until both the migration and Edge Function have been deployed separately.
