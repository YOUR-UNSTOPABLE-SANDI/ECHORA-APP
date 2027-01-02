import assert from "node:assert/strict";
import worker from "./worker.mjs";

const endpoint = "https://api.example.test/functions/v1/echora-api";
const upstream = "https://db.example.test/functions/v1/echora-api";
const origin = "https://app.example.test";
const secret = "synthetic-integration-fixture-only-0001";
const visitorToken = "a".repeat(32);
const makeRequest = (
  body?: object,
  headers: Record<string, string> = {},
  method = "POST",
) => new Request(endpoint, {
  method,
  headers: { "Content-Type": "application/json", Origin: origin, ...headers },
  body: body === undefined ? undefined : JSON.stringify(body),
});

Deno.test("Worker returns 429 before reading the body or calling Supabase", async () => {
  const request = makeRequest({ action: "create-post" }, { "CF-Connecting-IP": "192.0.2.1" });
  const response = await worker.fetch(request, {
    APP_ORIGINS: origin, SUPABASE_API_URL: upstream, ECHORA_INGRESS_SECRET: secret,
    API_ATTEMPTS: { limit: ({ key }: { key: string }) => {
      assert.equal(key, "192.0.2.1");
      return { success: false };
    } },
  });
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("Retry-After"), "60");
  assert.equal(response.headers.get("Access-Control-Expose-Headers"), "Retry-After");
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
  assert.equal(request.bodyUsed, false);
});

Deno.test("Worker handles CORS preflight locally and fails closed without ingress dependencies", async () => {
  const env = {
    APP_ORIGINS: origin, SUPABASE_API_URL: upstream, ECHORA_INGRESS_SECRET: secret,
    API_ATTEMPTS: { limit: () => { throw new Error("fixture binding failure"); } },
  };
  const preflight = await worker.fetch(makeRequest(undefined, {}, "OPTIONS"), env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Headers"), "content-type, apikey");
  assert.equal((await worker.fetch(makeRequest(undefined, {
    Origin: "https://unapproved.example.test",
  }, "OPTIONS"), env)).status, 403);
  assert.equal((await worker.fetch(makeRequest({}), env)).status, 503);
  assert.equal((await worker.fetch(makeRequest({}, { "CF-Connecting-IP": "192.0.2.1" }), env)).status, 503);
});

Deno.test("Worker and Edge Function separate ingress attempts from admitted database work", async (t) => {
  const variables = {
    APP_ORIGINS: origin,
    ECHORA_INGRESS_SECRET: secret,
    TURNSTILE_SECRET_KEY: "synthetic-turnstile-fixture",
    SUPABASE_URL: "https://db.example.test",
    SUPABASE_SERVICE_ROLE_KEY: "synthetic-key",
  };
  const originalVariables = Object.fromEntries(Object.keys(variables).map((name) => [name, Deno.env.get(name)]));
  for (const [name, value] of Object.entries(variables)) Deno.env.set(name, value);
  const originalServe = Deno.serve;
  const originalFetch = globalThis.fetch;
  type Handler = (request: Request) => Response | Promise<Response>;
  let handler: Handler | undefined;
  Deno.serve = ((callback: Handler) => { handler = callback; }) as unknown as typeof Deno.serve;
  let attempts = 0;
  let upstreamCalls = 0;
  let perVisitor = "allowed";
  let work = "allowed";
  const calls: string[] = [];
  const env = {
    APP_ORIGINS: origin, SUPABASE_API_URL: upstream, ECHORA_INGRESS_SECRET: secret,
    API_ATTEMPTS: { limit: ({ key }: { key: string }) => {
      assert.equal(key, "192.0.2.1");
      attempts++;
      return { success: true };
    } },
  };
  const throughWorker = (payload: object) =>
    worker.fetch(makeRequest(payload, { "CF-Connecting-IP": "192.0.2.1" }), env);
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init);
    if (request.url === upstream) {
      upstreamCalls++;
      assert.equal(init?.redirect, "error");
      assert.equal(request.headers.get("X-Echora-Ingress-Secret"), secret);
      assert.equal(request.headers.get("CF-Connecting-IP"), null);
      assert.equal(request.headers.get("X-Echora-Client-IP"), "192.0.2.1");
      return await handler!(request);
    }
    const url = new URL(request.url);
    if (url.hostname === "challenges.cloudflare.com") {
      calls.push("turnstile");
      return Response.json({ success: false });
    }
    assert.equal(url.origin, variables.SUPABASE_URL);
    if (url.pathname.endsWith("/consume_rate_limit_v2")) {
      const payload = await request.json();
      const global = payload.p_window_seconds === 600 && (
        payload.p_action === "next-post" || payload.p_max_requests > 60
      );
      calls.push(global ? "work" : "visitor");
      const mode = global ? work : perVisitor;
      if (mode === "offline") return Response.json({ message: "fixture outage" }, { status: 503 });
      return Response.json([{
        allowed: mode !== "limited", challenge_required: mode === "challenge",
        retry_after_seconds: mode === "limited" ? 42 : 0,
      }]);
    }
    assert.equal(url.pathname, "/rest/v1/rpc/next_available_posts");
    calls.push("discover");
    return Response.json([{ id: "fixture-post", content: "Fixture thought" }]);
  };

  try {
    await import("../supabase/functions/echora-api/index.ts");
    assert.ok(handler);
    await t.step("Origin POST without the Worker secret is refused before any database work", async () => {
      const response = await handler!(makeRequest({ action: "next-post", visitorToken }));
      assert.equal(response.status, 403);
      assert.deepEqual(calls.splice(0), []);
    });
    await t.step("invalid inputs for all six actions leave the shared budget untouched", async () => {
      for (const payload of [
        { action: "next-post", visitorToken: "invalid" },
        { action: "next-post", visitorToken, excludedPostIds: false },
        { action: "create-post", visitorToken, content: "" },
        { action: "respond", visitorToken, postId: "invalid", content: "Fixture" },
        { action: "retrieve", visitorToken, accessCode: "invalid" },
        { action: "list-reviews", visitorToken, limit: 51 },
        { action: "submit-review", visitorToken, captchaToken: 42 },
      ]) {
        assert.equal((await throughWorker(payload)).status, 400);
        assert.ok(calls.splice(0).every((call) => call === "visitor"));
      }
    });
    await t.step("failed verification, challenges, and visitor 429s leave the shared budget untouched", async () => {
      assert.equal((await throughWorker({ action: "submit-review", visitorToken })).status, 428);
      assert.deepEqual(calls.splice(0), []);
      assert.equal((await throughWorker({ action: "submit-review", visitorToken, captchaToken: "fixture" })).status, 403);
      assert.deepEqual(calls.splice(0), ["turnstile"]);
      perVisitor = "challenge";
      assert.equal((await throughWorker({ action: "create-post", visitorToken, content: "Fixture" })).status, 428);
      assert.deepEqual(calls.splice(0), ["visitor"]);
      perVisitor = "limited";
      assert.equal((await throughWorker({ action: "next-post", visitorToken })).status, 429);
      assert.deepEqual(calls.splice(0), ["visitor"]);
      perVisitor = "allowed";
    });
    await t.step("valid discovery reaches the database only when both budgets permit it", async () => {
      const payload = { action: "next-post", visitorToken };
      work = "limited";
      let response = await throughWorker(payload);
      assert.equal(response.status, 429);
      assert.equal(response.headers.get("Retry-After"), "42");
      assert.equal(response.headers.get("Access-Control-Expose-Headers"), "Retry-After");
      assert.deepEqual(calls.splice(0), ["visitor", "work"]);
      work = "offline";
      response = await throughWorker(payload);
      assert.equal(response.status, 503);
      assert.deepEqual(calls.splice(0), ["visitor", "work"]);
      work = "allowed";
      response = await throughWorker(payload);
      assert.equal(response.status, 200);
      assert.equal((await response.json()).post.id, "fixture-post");
      assert.deepEqual(calls.splice(0), ["visitor", "work", "discover"]);
    });
    assert.equal(attempts, 14);
    assert.equal(upstreamCalls, attempts);
  } finally {
    Deno.serve = originalServe;
    globalThis.fetch = originalFetch;
    for (const [name, value] of Object.entries(originalVariables)) {
      if (value === undefined) Deno.env.delete(name);
      else Deno.env.set(name, value);
    }
  }
});
