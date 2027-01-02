# Echora backend runbook

This is the current backend checklist for the static site and its Supabase Edge Function.

## What actually needs backend support

The anonymous thought flow already has its required backend: posts, responses, private access-code retrieval, RLS, rate limits, and optional Turnstile verification.

The review feature requires:

1. A `reviews` table so review text, stars, timestamps, and moderation state are durable.
2. Cloudflare Turnstile verification so automated bots cannot post freely.
3. A restricted public-list RPC that returns only `published` rows.
4. Separate rate limits for review submission and public review reads.
5. An operator takedown path for reviews that later violate the guidelines.

Moderator authentication and management of thoughts, replies, and reviews are implemented as a separate sign-in page and dashboard. Apply the moderator migrations and configure the server-only secrets below before using it. The moderator dashboard is not a public report queue.

The contact form does not require a database. It opens the published security email using `mailto:`. Storing contact messages would require a separate support inbox, retention policy, operator access model, and abuse controls, so it is intentionally not added here.

## Apply the backend changes

From `F:\ECHORA`:

```powershell
npx supabase login
npx supabase link --project-ref eprldbltksksrfnenqis
npx supabase db push --remote
npx supabase functions deploy echora-api
```

The migration order is filename order. The review migration is:

```text
supabase/migrations/20261230120000_reviews_and_public_review_rpc.sql
```

The moderator migrations follow it:

```text
supabase/migrations/20270102220000_moderator_auth.sql
supabase/migrations/20270102220100_moderator_rate_limits.sql
```

Do not run `supabase db push` without `--remote` unless Docker Desktop is running and you intentionally want to update the local Supabase stack.

## API ingress

Follow [the ingress rollout steps](./ingress/DEPLOY.md) before deploying an Edge Function that requires the Worker secret.

## Required secrets

The Edge Function needs Supabase's injected `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Configure these custom secrets:

```powershell
npx supabase secrets set APP_ORIGINS="https://askaechora.vercel.app"
npx supabase secrets set TURNSTILE_SECRET_KEY="YOUR_TURNSTILE_SECRET"
npx supabase secrets set MODERATOR_EMAIL="sandi_bros1234@kyun.lol"
npx supabase secrets set MODERATOR_FROM_EMAIL="YOUR_VERIFIED_RESEND_SENDER"
npx supabase secrets set RESEND_API_KEY="YOUR_RESEND_API_KEY"
npx supabase secrets set MODERATOR_OTP_PEPPER="GENERATE_AT_LEAST_32_RANDOM_CHARACTERS"
npx supabase secrets set 'MODERATOR_PASSWORD_HASH=pbkdf2-sha256$310000$SALT_HEX$HASH_HEX'
```

Preserve any approved preview or local origins when updating `APP_ORIGINS`. Configure `MODERATOR_PASSWORD_HASH` locally with PBKDF2-SHA256, a unique random 16-byte salt, at least 310,000 iterations, and a 32-byte derived key; do not share the password or hash in chat or commit it. Generate `MODERATOR_OTP_PEPPER` with a cryptographically secure random generator. Verify the sender domain/address in Resend first. Never place the service-role key, Turnstile secret, Resend key, password hash, or OTP pepper in `config.js`.

## Review lifecycle

The API accepts `submit-review`. After a successful Turnstile check, the review is published immediately, just like a thought. For removal, sign in at `/moderator-login.html` and use the moderator dashboard. This permanently deletes the selected item; deleting a thought also deletes its replies. If the dashboard is unavailable, the prior SQL takedown path remains:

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
- Verify wrong passwords, missing/invalid Turnstile, expired or reused OTPs, and expired sessions are rejected.
- Confirm moderator list endpoints show all content, deleting a thought removes its replies, and deleting a reply or review removes only that item.
- Confirm the browser clears its session and returns to sign-in after 30 minutes idle; active use refreshes the server session.
- Submit one review through the footer composer and complete Turnstile; verify its status is `published`.
- Verify it appears through `list-reviews` without manual approval.
- Mark a test review as rejected and confirm it is no longer returned.
- Confirm every review submission requires Turnstile and repeated submissions still hit the rate limit.
- Confirm the existing create, discover, respond, and retrieve actions still work.

No backend deployment is complete until both the migration and Edge Function have been deployed separately.
