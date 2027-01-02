# Echora

Leave a thought. Receive an echo.

Echora is a small anonymous posting and response app. Visitors can leave a thought, respond once to another visitor's thought, and retrieve responses to their own post with a private access code.

## Current MVP

- Plain HTML, CSS, and JavaScript frontend.
- Supabase PostgreSQL database with row-level security enabled.
- A Supabase Edge Function handles data operations; the browser never reads private tables directly.
- The private access code is generated randomly, shown once, and stored as a SHA-256 hash in the database.
- A random browser token helps prevent responding to one's own post and enforces one response per browser token per post. The server stores only its hash.
- Per-browser-token rate limits are enforced server-side with PostgreSQL: 3 posts per 10 minutes, 10 responses per hour, 30 thought lookups per hour, and 10 retrieval attempts per 10 minutes.
- A Cloudflare Worker limits API attempts before forwarding requests. [See the ingress rollout steps](./ingress/DEPLOY.md).
- Project-wide safety caps per 10 minutes are 60 posts, 180 responses, 600 thought lookups, and 300 retrievals. Reaching a global cap temporarily limits all visitors for that action.
- Cloudflare Turnstile is requested only after repeated writes (from the 3rd post per 10 minutes or 5th response per hour); hard per-token limits still apply. The Edge Function validates each single-use token and checks its action and hostname.
- The Edge Function enforces a 16 KiB request-body limit, validates UTF-8 JSON, normalizes text to NFC, enforces Unicode character limits, and rejects unsupported control characters. User text is rendered with DOM `textContent` rather than interpreted as HTML.
- Public reviews behave like thoughts: a successful Cloudflare Turnstile-protected submission is published immediately. Review text is limited to 50 words, ratings to 1–5 stars, and review submissions have their own rate limits. The status field remains available for future takedowns.
- A private moderator sign-in page and content dashboard support deleting thoughts, replies, and reviews. Sign-in requires the configured email/password, Cloudflare Turnstile, and an emailed one-time code. The API stores only a keyed hash of the code and a hash of the session token; the browser receives neither the password verifier nor service-role credentials. A moderator session expires after 30 minutes without activity.

This is an initial implementation, not a complete production launch. Per-token limits and challenge thresholds can be bypassed by clearing browser storage or changing browsers; global caps provide a shared service safety ceiling, not per-person enforcement. Moderation is an operator-only takedown tool, not a public report queue or promise of continuous review. Anonymous posting also does not guarantee that hosting or infrastructure providers process no technical metadata.

## Run locally

1. Create a Supabase project and note its project reference.
2. In the Supabase dashboard, copy the project URL and public anon key into `config.js`. Do not put the service-role key in this file.
3. Apply `supabase/migrations/20261210200000_initial_schema.sql` in the dashboard's SQL Editor.
   Apply each newer migration in `supabase/migrations/` as well, in filename order. The Phase 5.55 migration schedules hourly cleanup through `pg_cron` when it is already enabled; it does not change Supabase-managed cron privileges. Expired rate-limit rows are also pruned during API requests.
4. Install the Supabase CLI, authenticate, and link this folder to your project:

   ```powershell
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   ```

5. Set the exact browser origin(s) that may call the Edge Function:

   ```powershell
   supabase secrets set APP_ORIGINS="http://127.0.0.1:5500,https://askaechora.vercel.app"
   ```

   Keep every existing allowed origin in this comma-separated value when updating the secret. Use the exact site origin without a trailing slash.

6. Create a Cloudflare Turnstile widget for the frontend hostnames. Put its **site key** in `config.js` as `turnstileSiteKey`, and set the widget's **secret key** in Supabase:

   ```powershell
   supabase secrets set TURNSTILE_SECRET_KEY=YOUR_TURNSTILE_SECRET
   ```

   Never put the secret key in frontend code or share it in chat. The function checks Turnstile's returned hostname against the hostnames in `APP_ORIGINS`.

7. Deploy the `echora-api` Edge Function:

   ```powershell
   supabase functions deploy echora-api
   ```

   The Worker serves anonymous visitors. The function keeps `verify_jwt = false` and authenticates the Worker with its server secret. Database tables remain inaccessible directly to ordinary API roles. Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. Never put the service-role key in the frontend.

   Set `apiUrl` in `config.js` to the deployed Cloudflare Worker URL ending in `/functions/v1/echora-api`. The browser must use the Worker rather than calling the protected Edge Function directly. See [ingress/DEPLOY.md](./ingress/DEPLOY.md) for the Worker deployment and secret setup.

8. Verify the review backend after applying the final migrations and redeploying the function:

   ```powershell
   npx supabase db push --remote
   npx supabase functions deploy echora-api
   ```

   New reviews publish immediately after Turnstile verification. Once moderator access is configured, remove a review or other content through the moderator dashboard.

9. Configure moderator authentication only on the server:

   - Verify a sender address/domain in Resend and create a Cloudflare Turnstile widget for the site.
   - Set `MODERATOR_EMAIL` to `sandi_bros1234@kyun.lol`, `MODERATOR_FROM_EMAIL` to the verified Resend sender, `RESEND_API_KEY`, and `MODERATOR_OTP_PEPPER` (at least 32 random characters) as Supabase function secrets.
   - Generate `MODERATOR_PASSWORD_HASH` locally as `pbkdf2-sha256$310000$<32-hex-character-salt>$<64-hex-character-hash>` using PBKDF2-SHA256 with a unique random 16-byte salt and a 32-byte derived key. Do not send the password or hash in chat or commit either value.
   - The previous step applies all migrations in filename order, including `20270102220000_moderator_auth.sql` and `20270102220100_moderator_rate_limits.sql`. After setting these secrets, redeploy the Edge Function and Worker. Set the Turnstile public site key in `config.js`; never put email-provider keys, password hashes, OTP peppers, ingress secrets, or the Supabase service-role key in frontend files.
   - The sign-in page is `/moderator-login.html`; its HTML shell is publicly served, while every data read and deletion is protected by the server-side session. Do not treat hiding or redirecting the dashboard page as the authorization boundary.

10. Serve the repository root with a local static web server (for example, VS Code Live Server) and open the resulting local URL. Make sure its origin matches `APP_ORIGINS`.

The site stays in setup mode until `config.js` contains valid Supabase settings and the deployed Worker URL in `apiUrl`. The Supabase URL, anon key, and Worker URL are public client configuration; never put the service-role key in this file.

## Privacy notes

- The browser calls the API ingress Worker with the public anon key. The Worker authenticates to the Supabase Edge Function with a separate server secret; database access remains server-side.
- The Worker accepts anonymous visitors. CORS limits browser origins; the Edge Function requires the Worker secret for POST requests. Visitor-token and global action limits protect API capacity, risk-triggered Turnstile challenges protect repeated writes, and private retrieval requires the high-entropy access code.
- API responses use `Cache-Control: no-store` so access codes and private replies are not cached.
- Row-level security is enabled and forced on the app tables, and `anon`/`authenticated` roles have no direct table privileges. FORCE RLS does not restrict the current database owner or `service_role`, which have `BYPASSRLS`.
- Responses and post content are returned only through the Edge Function's explicit actions.
- Access codes have 144 bits of randomness. Only their SHA-256 hashes are stored.
- The browser token is pseudonymous, not proof of a real-world person. Clearing browser storage can create a new token and bypass per-browser limits; shared global caps are not identity-based and may throttle all visitors when reached.
- Cloudflare uses client IP addresses to limit API attempts at ingress. PostgreSQL global counters are action-level totals; per-browser counters store only a hash of the visitor token and are cleaned after expiration.

## Policies and safety documents

- [Privacy Policy](./PRIVACY_POLICY.md) — draft; complete operator, age, retention, provider, and jurisdiction details before publishing.
- [Terms of Use](./TERMS_OF_USE.md) — draft; requires operator and jurisdiction review.
- [User Guidelines](./USER_GUIDELINES.md) — expected visitor behavior and service limitations.
- [Safety Protocol](./SAFETY_PROTOCOL.md) — operator working procedure, not an implemented reporting or moderation feature.

The site has no public in-product report button or moderation queue, and visitors cannot delete their own content. The operator-only dashboard can delete thoughts, replies, and reviews. Neither the dashboard nor publishing these documents creates a staffed response process.

The contact form opens the published contact email and does not store messages in Supabase. A stored support inbox, public report queue, or automated moderation system is not part of this implementation.
