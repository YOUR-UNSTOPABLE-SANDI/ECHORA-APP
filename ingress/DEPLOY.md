<!-- coderabbit-ai-generated:v1 -->

# Deploy the Echora API ingress

The browser calls the Cloudflare Worker, which limits all POST attempts by Cloudflare's client address before reading the body or contacting Supabase. Its limit is 60 requests per minute per IP **per Cloudflare location**, so users sharing an IP also share that quota in that location. PostgreSQL still enforces visitor limits and a shared action budget. Invalid inputs, challenge responses, failed Turnstile checks, and visitor limit rejections do not count as admitted work. A valid lookup or write can still use capacity even if its record is absent or the database rejects the operation.

## Stage the rollout

1. In Cloudflare, create a dedicated Worker for each environment using `ingress/wrangler.toml`. Pick an unused rate limit namespace in your account if namespace `1` is already taken. Use a Cloudflare hostname where Cloudflare provides `CF-Connecting-IP`; do not put an untrusted proxy in front of this Worker.
2. Set the Worker environment variables `SUPABASE_API_URL` to the exact HTTPS Supabase Edge Function URL and `APP_ORIGINS` to the approved web origins, matching the Supabase setting. Configure a new shared ASCII secret of at least 32 random characters as `ECHORA_INGRESS_SECRET` in both Cloudflare Worker Secrets and Supabase Edge Function Secrets. Do not commit it or put it in `config.js`. Deploy the Worker and check its preflight and one allowed API request.
3. Set `config.js`'s `apiUrl` to the Worker URL including `/functions/v1/echora-api`. Add the exact Worker origin to the `connect-src` directive in `vercel.json`. Publish the frontend and confirm that all actions use the Worker. Cached older clients may need to refresh when direct POST access closes.
4. Deploy the updated `echora-api` function. Verify the browser can still post, discover, respond, retrieve, and submit and list reviews; direct POST requests without the Worker secret must be rejected. A missing secret disables API POST handling. For rollback, keep the frontend on the Worker and restore the last working protected deployment; reverting to a function that does not require the secret reopens direct API access.

## Watch availability

Use Worker analytics for overall traffic and error volume, and sampled invocation logs for 429s and upstream failures. Set up alerting for elevated Worker errors or rejection rates and Supabase limiter failures, then verify delivery to your operations channel. Compare rates against normal usage before adjusting the per-IP cap. Do not log raw request headers, visitor identifiers, or shared secrets.

The Worker does not prevent requests from reaching Supabase's public gateway. The secret check stops those requests before body parsing, database calls, or Turnstile checks in the function; an invocation can still occur. This setup does not establish network DDoS protection or production throughput.

Local regression tests: `deno test --node-modules-dir=none --allow-env=ECHORA_INGRESS_SECRET,APP_ORIGINS,SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,TURNSTILE_SECRET_KEY ingress/availability_test.ts`. They use local fixtures for the Cloudflare binding, Supabase responses, and Turnstile.

References: [Cloudflare rate limit binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/), [Cloudflare request headers](https://developers.cloudflare.com/fundamentals/reference/http-request-headers/), [Supabase Edge Function secrets](https://supabase.com/docs/guides/functions/secrets).
