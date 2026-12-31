# Echora Architecture Handoff

This document describes the implementation currently in this repository. Read it with the source files before making changes; the code and applied Supabase state are authoritative if they differ from this summary.

## Product and runtime at a glance

Echora (site title: **Ask A Echora**) is an anonymous thought-and-response website. A visitor can leave a thought, discover up to five eligible thoughts and respond to one, or retrieve responses to their own thought with a one-time-shown private access code.

This is a small, static, browser-rendered site, not a React, Vite, Next.js, or server-rendered application.

```text
Visitor browser
  ├─ Static HTML, CSS, JS, image assets ───────────────> Vercel
  └─ JSON POST + public anon key + visitor token ─────> Supabase Edge Function
                                                          │
                                                          ├─ validates request/origin
                                                          ├─ enforces global + visitor limits
                                                          ├─ optionally verifies Turnstile
                                                          └─ uses service-role client
                                                               │
                                                               └─ Supabase Postgres
                                                                  tables + restricted RPCs
```

The static frontend and data API are separate deployments. Deploying files to Vercel does **not** deploy the Supabase function or apply SQL migrations. Deploying the function does **not** publish the website.

## Repository map

| Path | Responsibility |
| --- | --- |
| [index.html](./index.html) | Single-page structure, hero, hidden action panels, shared forms, dialogs, script loading, Vercel Analytics snippet. |
| [styles.css](./styles.css) | All visual styling, responsive layout, themes, focus states, and reduced-motion behavior. |
| [app.js](./app.js) | Form validation and UX, visitor token, API calls, discovery cards, response composer, Turnstile client flow, status messages. |
| [navigation.js](./navigation.js) | Header action navigation, hidden-panel visibility, URL hash synchronization, menu drawer, hero CTA, demo dialog. |
| [i18n.js](./i18n.js) | English, French, Spanish, Japanese, and Simplified Chinese catalogs and language switching. |
| [theme.js](./theme.js) | Light/dark theme initialization and local preference. |
| [config.js](./config.js) | Browser-safe Supabase URL/public anon key and Turnstile site key. Never put a service-role key here. |
| [assets/echora-moonlit-cityscape.png](./assets/echora-moonlit-cityscape.png) | Homepage artwork. |
| [supabase/functions/echora-api/index.ts](./supabase/functions/echora-api/index.ts) | The only application API; runs on Supabase Edge Functions (Deno). |
| [supabase/config.toml](./supabase/config.toml) | Function configuration; `verify_jwt = false` because anonymous visitors use the app. |
| [supabase/migrations/](./supabase/migrations/) | Ordered Postgres schema, security, rate-limit, discovery-RPC, and direct-publish review migrations. |
| [README.md](./README.md) | Setup, deployment, and security notes. |
| [googlecda6dbeb3b082206.html](./googlecda6dbeb3b082206.html) | Google Search Console ownership verification file; leave it deployed. |

`package.json` has the Supabase CLI as a development dependency; there is no frontend build step or npm test/build script. `.vscode/settings.json` currently enables the Deno language server for `supabase/functions`; Git reported `.vscode/` as untracked at handoff time, so preserve it and check with the user before including it in a commit.

## Frontend behavior

### Navigation and panels

The three action buttons in the desktop header are the only three-action pill navigation. At narrower widths this header pill is hidden by CSS; the menu remains available. The hero has a separate **Leave a Thought** CTA and an informational **Watch a Demo** dialog.

`navigation.js` shows exactly one of `#compose`, `#discover`, or `#my-echoes` when an action is chosen. It updates button `aria-pressed` values, the URL hash, and focus/scroll position. The panels start hidden in `index.html`; do not remove `hidden` or add duplicate forms. The hero CTA uses the same compose panel. The demo is a local three-step dialog, not a video player or API call.

### App state and forms

- Post form: one thought, maximum 2,000 Unicode code points.
- Discovery: `#find-post` fetches up to five randomized eligible thoughts; `#draw-posts` requests the next batch. IDs already seen in the current page session are sent as exclusions. This in-memory set is not durable across reloads.
- Each thought card uses the single `#response-form`. Selecting a card moves that form into the selected card; drafts are kept in page memory per post. Successful responses remove the card from the current batch.
- Response form: one response, maximum 1,000 Unicode code points.
- Retrieval form: accepts the 36-hex-character private access code and displays the thought and its ordered responses.
- User text is normalized to NFC and rendered with `textContent`, not inserted as HTML. Writing hints are client-side UX only, not moderation.
- Language and theme preferences are stored in browser local storage. The visitor token is stored separately under `echora.visitor-token`.

## Browser-to-API contract

`app.js` sends JSON `POST` requests to:

```text
{apiUrl}  # Cloudflare Worker URL ending in /functions/v1/echora-api
```

The request includes the public `apikey` header and a JSON body. There is no browser-side Supabase table query. The API accepts these actions:

| `action` | Required payload fields | Success response |
| --- | --- | --- |
| `create-post` | `content`, `visitorToken`; `captchaToken` only when challenged | `201 { postId, accessCode }` |
| `next-post` | `visitorToken`, optional `excludedPostIds` | `200 { posts, post }`; `posts` contains up to five and `post` is the first item or `null` for compatibility. |
| `respond` | `postId`, `content`, `visitorToken`; `captchaToken` only when challenged | `201 { ok: true }` |
| `retrieve` | `accessCode`, `visitorToken` | `200 { post, responses }` |
| `submit-review` | `content`, `stars`, `visitorToken`, optional `displayName`, `captchaToken` | `201 { review, message }`; published after Turnstile verification. |
| `list-reviews` | `visitorToken`, optional `limit`, `offset` | `200 { reviews }`; published rows only. |

Keep the action names, payload fields, response shapes, and status handling consistent across `app.js`, the Edge Function, and database RPCs. The function limits request bodies to 16 KiB, validates JSON/UTF-8, validates UUIDs and visitor-token shape, normalizes input, enforces character limits, and returns JSON errors. A challenge response uses HTTP `428` and `{ captchaRequired: true }`; the frontend then renders Turnstile and retries with its token.

## Database model and invariants

Apply migrations in filename order:

1. `20261210200000_initial_schema.sql`
   - `posts`: content, hashed access code, hashed author visitor token, timestamp.
   - `responses`: post foreign key, content, hashed responder token, timestamp; unique `(post_id, responder_token_hash)`.
   - Enables RLS, revokes direct `anon`/`authenticated` table access, grants database operations to `service_role`.
   - Trigger prevents a post author from responding to their own post.
   - Defines legacy `next_available_post(text)`; current API uses the later batch RPC instead.
2. `20261212202000_rate_limiting.sql`
   - `rate_limit_buckets` table and legacy `consume_rate_limit(...)` function.
3. `20261212220900_phase_5_55_global_limits_and_rls.sql`
   - Defines `consume_rate_limit_v2(...)`, forces RLS on the application tables, and conditionally schedules hourly cleanup if `pg_cron` already exists.
   - The checked-in version does not create `pg_cron` or grant/revoke Supabase-managed cron privileges.
4. `20261215111500_discovery_batches.sql`
   - Defines `next_available_posts(...)`, returning up to five random posts that are not authored by or already answered by the visitor and are not in the supplied exclusion list.
5. `20261230120000_reviews_and_public_review_rpc.sql`
   - Adds the `reviews` table and restricted `list_published_reviews(...)` RPC.
   - Extends the atomic rate limiter for `submit-review` and `list-reviews` while preserving the existing function signature used by the API.
6. `20261230123000_direct_publish_reviews.sql`
   - Makes successful review submissions publish immediately; status fields remain available for future takedowns.

The active Edge Function requires `public.consume_rate_limit_v2(text,text,integer,integer,integer,boolean)` and `public.next_available_posts(text,uuid[])`. A prior migration error or a migration that was not applied can leave the live database behind the local source; verify these functions in the target database rather than assuming migration state from Git.

Access codes are generated from 18 random bytes (36 hex characters); only a SHA-256 hash is stored. The browser's 16-byte random visitor token is pseudonymous, is not an account or verified identity, and only its hash is stored server-side. Clearing browser storage or changing browsers changes that token. Retrieval is protected by possession of the high-entropy access code, not login.

## Abuse controls and security boundaries

- `verify_jwt = false` allows the anonymous flow through the Worker. The Supabase endpoint requires the Worker secret before processing POST requests; CORS is not authentication.
- `APP_ORIGINS` is a comma-separated list of exact browser origins (scheme + host, no trailing slash). It controls CORS and supplies allowed hostnames for Turnstile validation. Include the production origin `https://askaechora.vercel.app` and only the local/preview origins actually needed.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are read by the Edge Function from Supabase's injected environment. Never expose or paste the service-role key into frontend code, Git, or chat.
- The browser's anon/publishable key and Turnstile site key are public client configuration; keep the Turnstile secret server-side.
- Current per-visitor caps: create 3 per 10 minutes; next-post 30 per hour; respond 10 per hour; retrieve 10 per 10 minutes.
- Current project-wide caps: create 60, next-post 600, respond 180, retrieve 300 per 10 minutes.
- Turnstile is requested after repeated writes for thoughts/responses (create-post challenge threshold 2; respond threshold 4), and is required for every review submission. It is checked server-side for success, action, and hostname. The hard per-visitor caps still apply.
- Cloudflare limits attempts using its client IP. PostgreSQL limits use hashed browser tokens and action keys. The global cap applies to work admitted after input, verification, and visitor-limit checks, and can temporarily affect all visitors.
- Expired rate-limit rows are pruned during API requests in bounded batches. Hourly `pg_cron` cleanup is optional; do not use `CASCADE` or broad privilege changes to make the optional schedule work.
- Reviews publish immediately after the same Cloudflare Turnstile protection used for abuse control. Operators can still mark a published review as `rejected` later if a takedown is necessary.
- User-generated text is inserted into DOM text nodes. Preserve this pattern.

## Configuration and deployment

### Frontend

Vercel serves the repository as static files; there is no bundler. Publish the root HTML, JS, CSS, and `assets/` together. The Google verification file must remain at the deployed site root. The Vercel Analytics script in `index.html` is expected to be served by Vercel when Web Analytics is enabled; a plain local static server will return 404 for `/_vercel/insights/script.js`.

### Supabase

Required function configuration:

- Supabase-injected `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
- Custom secret `APP_ORIGINS`.
- Custom `TURNSTILE_SECRET_KEY` when the Turnstile site key is configured and challenges need to be verified.

Review-specific limits are currently: two submissions per visitor token per hour with Turnstile required on each submission, sixty public review-list requests per visitor token per ten minutes, and project-wide caps of 120 submissions and 1,200 list requests per ten minutes.

Set secrets in Supabase Dashboard → Edge Functions → Secrets or with the CLI. Updating a secret replaces its value; secret values cannot be read back from the digest shown in the dashboard. Preserve all needed origins when updating `APP_ORIGINS`. Deploy the function separately with the Supabase CLI after changing function source. Apply migrations separately in filename order.

## Debugging guide

1. **Browser says “fetch failed” / no useful API response:** inspect browser Network for the request to `/functions/v1/echora-api`, its status, and CORS headers. Confirm the page's exact origin is present in `APP_ORIGINS`. Check Supabase Edge Function logs for the same timestamp.
2. **API reports requests unavailable (503):** check logs and confirm `consume_rate_limit_v2` exists with the expected signature and the migration completed.
3. **Discovery fails while other actions work:** confirm `next_available_posts(text, uuid[])` exists and the `20261215111500_discovery_batches.sql` migration completed.
4. **Turnstile fails:** verify the site key matches the deployed hostname, the server secret is set, and that hostname's origin is in `APP_ORIGINS`. Never share the secret value.
5. **VS Code red errors for `Deno` or `npm:` imports:** these are usually the built-in TypeScript server treating a Deno Edge Function as Node/browser TypeScript. Install/enable the Deno VS Code extension for `./supabase/functions`; editor diagnostics alone do not prove deployed runtime failure.
6. **SQL migration fails at cron privileges:** use the current checked-in migration, which does not grant/revoke Supabase-managed cron privileges. Do not add `CASCADE`. Verify required RPCs after applying it; do not assume a failed SQL Editor run rolled back or committed every statement.
7. **A submitted review is not visible:** check the Edge Function response, Turnstile verification, `APP_ORIGINS`, and the row's `status`. A successful submission should have `status = 'published'` and a `published_at` timestamp.

## Guardrails for future AI-assisted work

- First inspect the relevant source, current Git status, and applied/deployed state. Do not assume Git state equals production state.
- For visual/UI requests, keep changes frontend-only unless the user explicitly authorizes backend work.
- Do not redesign database schemas, API routes, authentication, persistence, or security settings as a side effect of a UI task.
- If an API change is explicitly requested, update and verify the frontend contract, Edge Function, SQL migration, and deployment instructions together.
- Keep review takedowns operator-controlled. Never expose rejected rows through the public review RPC.
- Never duplicate the shared response form, bypass the Edge Function from the browser, expose server secrets, or weaken RLS.
- Keep the static HTML/CSS/JavaScript architecture unless the user explicitly asks for a framework migration.
- Do not claim a deploy, migration, indexing event, or live backend test succeeded unless it was actually verified.
