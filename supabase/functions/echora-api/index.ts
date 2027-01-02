import { timingSafeEqual } from "node:crypto";
import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const ingressSecret = new TextEncoder().encode(Deno.env.get("ECHORA_INGRESS_SECRET") ?? "");
const turnstileSecretKey = Deno.env.get("TURNSTILE_SECRET_KEY");
const allowedOrigins = (Deno.env.get("APP_ORIGINS") ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const headersFor = (origin: string | null) => {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
};

const json = (body: unknown, status: number, headers: HeadersInit) => {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Content-Type", "application/json");
  return new Response(JSON.stringify(body), { status, headers: responseHeaders });
};

const hash = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

const validVisitorToken = (value: unknown): value is string =>
  typeof value === "string" && /^[a-f0-9]{32}$/.test(value);

const disallowedControls = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/;

const normalizeUserText = (value: unknown, maximum: number): string | null => {
  if (typeof value !== "string" || disallowedControls.test(value)) {
    return null;
  }

  if (action === "moderator-session") {
    return json({ expiresInSeconds: 1800 }, 200, headers);
  }

  const normalized = value.normalize("NFC").trim();
  if (normalized.length < 1 || Array.from(normalized).length > maximum) {
    return null;
  }
  if (new TextDecoder().decode(new TextEncoder().encode(normalized)) !== normalized) {
    return null;
  }

  return normalized;
};

const validUuid = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const rateLimitPolicies: Record<string, { maxRequests: number; windowSeconds: number; challengeAfter?: number }> = {
  "create-post": { maxRequests: 3, windowSeconds: 600, challengeAfter: 2 },
  "next-post": { maxRequests: 30, windowSeconds: 3600 },
  "respond": { maxRequests: 10, windowSeconds: 3600, challengeAfter: 4 },
  "retrieve": { maxRequests: 10, windowSeconds: 600 },
  "submit-review": { maxRequests: 2, windowSeconds: 3600 },
  "list-reviews": { maxRequests: 60, windowSeconds: 600 },
};

const globalRateLimitPolicies: Record<string, { maxRequests: number; windowSeconds: number }> = {
  "create-post": { maxRequests: 60, windowSeconds: 600 },
  "next-post": { maxRequests: 600, windowSeconds: 600 },
  "respond": { maxRequests: 180, windowSeconds: 600 },
  "retrieve": { maxRequests: 300, windowSeconds: 600 },
  "submit-review": { maxRequests: 120, windowSeconds: 600 },
  "list-reviews": { maxRequests: 1200, windowSeconds: 600 },
};

const allowedHostnames = allowedOrigins.flatMap((origin) => {
  try {
    return [new URL(origin).hostname];
  } catch {
    return [];
  }
});

const getSupabase = () => {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Supabase function secrets are not configured.");
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
};

const consumeRateLimit = async (
  supabase: ReturnType<typeof getSupabase>,
  keyHash: string,
  action: string,
  maxRequests: number,
  windowSeconds: number,
  challengeAfter: number | null,
  challengeVerified: boolean,
) => {
  const { data, error } = await supabase.rpc("consume_rate_limit_v2", {
    p_key_hash: keyHash,
    p_action: action,
    p_max_requests: maxRequests,
    p_window_seconds: windowSeconds,
    p_challenge_after: challengeAfter,
    p_challenge_verified: challengeVerified,
  });

  const result = data?.[0];
  if (
    error ||
    !result ||
    typeof result.allowed !== "boolean" ||
    typeof result.challenge_required !== "boolean" ||
    typeof result.retry_after_seconds !== "number"
  ) {
    console.error("Echora rate limiter failed:", error);
    return null;
  }

  return {
    allowed: result.allowed,
    challenge_required: result.challenge_required,
    retry_after_seconds: result.retry_after_seconds,
  };
};

const rateLimitedResponse = (retryAfterSeconds: number, headers: HeadersInit) => {
  const retryAfter = Math.max(1, retryAfterSeconds);
  const limitedHeaders = new Headers(headers);
  limitedHeaders.set("Retry-After", String(retryAfter));
  limitedHeaders.set("Access-Control-Expose-Headers", "Retry-After");
  return json(
    { error: "You have made too many requests. Please try again later.", retryAfterSeconds: retryAfter },
    429,
    limitedHeaders,
  );
};

const bytesToHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

const hexToBytes = (value: string) => {
  if (!/^(?:[a-f0-9]{2})+$/i.test(value)) return null;
  return Uint8Array.from(value.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16));
};

const bytesEqual = (left: Uint8Array, right: Uint8Array) => {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
};

const verifyModeratorPassword = async (password: string) => {
  const encoded = Deno.env.get("MODERATOR_PASSWORD_HASH") ?? "";
  const [algorithm, iterationText, saltText, hashText] = encoded.split("$");
  const iterations = Number(iterationText);
  const salt = hexToBytes(saltText ?? "");
  const expected = hexToBytes(hashText ?? "");
  if (
    algorithm !== "pbkdf2-sha256" ||
    !Number.isInteger(iterations) ||
    iterations < 310_000 ||
    iterations > 1_000_000 ||
    !salt ||
    salt.length < 16 ||
    !expected ||
    expected.length !== 32
  ) {
    return false;
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const derived = new Uint8Array(await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    256,
  ));
  return bytesEqual(derived, expected);
};

const hashModeratorCode = async (challengeId: string, code: string) => {
  const pepper = Deno.env.get("MODERATOR_OTP_PEPPER") ?? "";
  if (pepper.length < 32) throw new Error("Moderator OTP pepper is not configured.");
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pepper),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return bytesToHex(new Uint8Array(await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${challengeId}:${code}`),
  )));
};

const createModeratorCode = () => {
  const range = 100_000_000;
  const ceiling = Math.floor(0x1_0000_0000 / range) * range;
  const value = new Uint32Array(1);
  do {
    crypto.getRandomValues(value);
  } while (value[0] >= ceiling);
  return String(value[0] % range).padStart(8, "0");
};

const createModeratorToken = () => bytesToHex(crypto.getRandomValues(new Uint8Array(32)));

const verifyTurnstileToken = async (token: string, action: string, headers: HeadersInit) => {
  if (!turnstileSecretKey) {
    console.error("Turnstile secret is not configured.");
    return json({ error: "Human verification is temporarily unavailable." }, 503, headers);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  let response: Response;
  try {
    response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: turnstileSecretKey,
        response: token,
        idempotency_key: crypto.randomUUID(),
      }),
      signal: controller.signal,
    });
  } catch (error) {
    console.error("Turnstile verification request failed:", error);
    return json({ error: "Human verification is temporarily unavailable. Please try again." }, 503, headers);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    console.error("Turnstile verification returned HTTP", response.status);
    return json({ error: "Human verification is temporarily unavailable. Please try again." }, 503, headers);
  }

  let verification: { success?: unknown; hostname?: unknown; action?: unknown };
  try {
    verification = await response.json();
  } catch (error) {
    console.error("Turnstile returned an invalid verification response:", error);
    return json({ error: "Human verification is temporarily unavailable. Please try again." }, 503, headers);
  }

  if (
    verification.success !== true ||
    verification.action !== action ||
    typeof verification.hostname !== "string" ||
    !allowedHostnames.includes(verification.hostname)
  ) {
    return json({ error: "Human verification failed. Please complete it and try again." }, 403, headers);
  }
  return null;
};

const moderatorRateLimit = async (
  supabase: ReturnType<typeof getSupabase>,
  request: Request,
  action: string,
  maximum: number,
  windowSeconds: number,
  headers: HeadersInit,
) => {
  const clientIp = request.headers.get("X-Echora-Client-IP");
  if (!clientIp || clientIp.length > 64) {
    return json({ error: "Request must use the configured API entry point." }, 403, headers);
  }
  const limit = await consumeRateLimit(
    supabase,
    await hash(`moderator:${action}:${clientIp}`),
    "moderator",
    maximum,
    windowSeconds,
    null,
    false,
  );
  if (!limit) {
    return json({ error: "Requests are temporarily unavailable. Please try again." }, 503, headers);
  }
  return limit.allowed ? null : rateLimitedResponse(limit.retry_after_seconds, headers);
};

const authorizeModeratorSession = async (
  supabase: ReturnType<typeof getSupabase>,
  sessionToken: unknown,
) => {
  if (typeof sessionToken !== "string" || !/^[a-f0-9]{64}$/.test(sessionToken)) return false;
  const tokenHash = await hash(sessionToken);
  const now = new Date();
  const { data, error } = await supabase
    .from("moderator_sessions")
    .select("token_hash")
    .eq("token_hash", tokenHash)
    .gt("expires_at", now.toISOString())
    .maybeSingle();
  if (error) throw error;
  if (!data) return false;

  const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();
  const { error: updateError } = await supabase
    .from("moderator_sessions")
    .update({ expires_at: expiresAt })
    .eq("token_hash", tokenHash);
  if (updateError) throw updateError;
  return tokenHash;
};

const sendModeratorCode = async (code: string) => {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("MODERATOR_FROM_EMAIL");
  const to = Deno.env.get("MODERATOR_EMAIL");
  if (!apiKey || !from || !to) {
    throw new Error("Moderator email delivery is not configured.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "Your Ask A Echora moderator sign-in code",
        text: `Your one-time sign-in code is ${code}. It expires in 10 minutes and can be used once. If you did not request it, ignore this email.`,
        html: `<p>Your one-time sign-in code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p><p>It expires in 10 minutes and can be used once. If you did not request it, ignore this email.</p>`,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.error("Moderator email provider returned HTTP", response.status);
      throw new Error("Moderator email delivery failed.");
    }
  } finally {
    clearTimeout(timeout);
  }
};

const handleModeratorAction = async (
  request: Request,
  payload: Record<string, unknown>,
  action: string,
  supabase: ReturnType<typeof getSupabase>,
  headers: HeadersInit,
) => {
  const knownActions = new Set([
    "moderator-request-code",
    "moderator-verify-code",
    "moderator-list",
    "moderator-delete",
    "moderator-session",
    "moderator-signout",
  ]);
  if (!knownActions.has(action)) {
    return json({ error: "Unknown action." }, 400, headers);
  }

  if (action === "moderator-request-code") {
    if (
      typeof payload.email !== "string" ||
      typeof payload.password !== "string" ||
      payload.password.length < 1 ||
      payload.password.length > 1024
    ) {
      return json({ error: "Enter the moderator email and password." }, 400, headers);
    }
    if (typeof payload.captchaToken !== "string" || payload.captchaToken.length < 1 || payload.captchaToken.length > 2048) {
      return json(
        { error: "Complete the human verification check.", captchaRequired: true },
        428,
        headers,
      );
    }
    const captchaFailure = await verifyTurnstileToken(payload.captchaToken, action, headers);
    if (captchaFailure) return captchaFailure;

    const limited = await moderatorRateLimit(supabase, request, action, 5, 600, headers);
    if (limited) return limited;

    const expectedEmail = Deno.env.get("MODERATOR_EMAIL") ?? "";
    const passwordValid = await verifyModeratorPassword(payload.password);
    const emailValid = expectedEmail.length > 0 &&
      payload.email.trim().toLowerCase() === expectedEmail.trim().toLowerCase();
    if (!passwordValid || !emailValid) {
      return json({ error: "The sign-in details could not be verified." }, 401, headers);
    }

    const otpPepper = Deno.env.get("MODERATOR_OTP_PEPPER") ?? "";
    const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";
    const sender = Deno.env.get("MODERATOR_FROM_EMAIL") ?? "";
    if (otpPepper.length < 32 || !resendKey || !sender) {
      console.error("Moderator authentication or email delivery is not configured.");
      return json({ error: "Moderator sign-in is temporarily unavailable." }, 503, headers);
    }

    const challengeId = crypto.randomUUID();
    const code = createModeratorCode();
    const codeHash = await hashModeratorCode(challengeId, code);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const { error: deleteExpiredError } = await supabase
      .from("moderator_auth_challenges")
      .delete()
      .lt("expires_at", new Date().toISOString());
    if (deleteExpiredError) throw deleteExpiredError;
    const { error: deleteExpiredSessionsError } = await supabase
      .from("moderator_sessions")
      .delete()
      .lt("expires_at", new Date().toISOString());
    if (deleteExpiredSessionsError) throw deleteExpiredSessionsError;

    const { error: insertError } = await supabase
      .from("moderator_auth_challenges")
      .insert({ id: challengeId, code_hash: codeHash, expires_at: expiresAt });
    if (insertError) throw insertError;

    try {
      await sendModeratorCode(code);
    } catch (error) {
      await supabase.from("moderator_auth_challenges").delete().eq("id", challengeId);
      console.error("Moderator one-time code delivery failed.");
      throw error;
    }
    return json({ challengeId, expiresInSeconds: 600 }, 202, headers);
  }

  if (action === "moderator-verify-code") {
    const limited = await moderatorRateLimit(supabase, request, action, 10, 600, headers);
    if (limited) return limited;
    if (!validUuid(payload.challengeId) || typeof payload.code !== "string" || !/^\d{8}$/.test(payload.code)) {
      return json({ error: "The verification code is invalid or expired." }, 401, headers);
    }
    const codeHash = await hashModeratorCode(payload.challengeId, payload.code);
    const { data, error } = await supabase.rpc("consume_moderator_auth_code", {
      p_challenge_id: payload.challengeId,
      p_code_hash: codeHash,
    });
    if (error) throw error;
    if (data !== true) {
      return json({ error: "The verification code is invalid or expired." }, 401, headers);
    }

    const sessionToken = createModeratorToken();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const { error: sessionError } = await supabase
      .from("moderator_sessions")
      .insert({ token_hash: await hash(sessionToken), expires_at: expiresAt });
    if (sessionError) throw sessionError;
    return json({ sessionToken, expiresInSeconds: 1800 }, 200, headers);
  }

  const limited = await moderatorRateLimit(
    supabase,
    request,
    action,
    action === "moderator-delete" ? 30 : 120,
    600,
    headers,
  );
  if (limited) return limited;

  const tokenHash = await authorizeModeratorSession(supabase, payload.sessionToken);
  if (!tokenHash) return json({ error: "Your moderator session has expired. Sign in again." }, 401, headers);

  if (action === "moderator-signout") {
    const { error } = await supabase.from("moderator_sessions").delete().eq("token_hash", tokenHash);
    if (error) throw error;
    return json({ signedOut: true }, 200, headers);
  }

  if (action === "moderator-delete") {
    const contentType = payload.contentType;
    if (
      !["thought", "response", "review"].includes(String(contentType)) ||
      !validUuid(payload.id)
    ) {
      return json({ error: "Choose a valid item to delete." }, 400, headers);
    }
    const table = contentType === "thought"
      ? "posts"
      : contentType === "response"
        ? "responses"
        : "reviews";
    const denied = await (async () => {
      const { data: bucket, error } = await supabase.rpc("consume_rate_limit_v2", {
        p_key_hash: await hash(`echora:moderator:delete:${tokenHash}`),
        p_action: "moderator",
        p_max_requests: 30,
        p_window_seconds: 600,
        p_challenge_after: null,
        p_challenge_verified: false,
      });
      if (error || !bucket?.[0]) {
        console.error("Moderator delete limiter failed:", error);
        return json({ error: "Requests are temporarily unavailable. Please try again." }, 503, headers);
      }
      return bucket[0].allowed ? null : rateLimitedResponse(bucket[0].retry_after_seconds, headers);
    })();
    if (denied) return denied;
    const { data, error } = await supabase.from(table).delete().eq("id", payload.id).select("id").maybeSingle();
    if (error) throw error;
    if (!data) return json({ error: "That item is no longer available." }, 404, headers);
    return json({ deleted: true, contentType }, 200, headers);
  }

  if (action === "moderator-list") {
    const kind = payload.kind;
    const offset = payload.offset === undefined ? 0 : payload.offset;
    const limit = payload.limit === undefined ? 20 : payload.limit;
    if (
      !["thoughts", "responses", "reviews"].includes(String(kind)) ||
      typeof offset !== "number" || !Number.isInteger(offset) || offset < 0 ||
      typeof limit !== "number" || !Number.isInteger(limit) || limit < 1 || limit > 50
    ) {
      return json({ error: "The moderation page parameters are invalid." }, 400, headers);
    }

    const [postCount, responseCount, reviewCount] = await Promise.all([
      supabase.from("posts").select("id", { count: "exact", head: true }),
      supabase.from("responses").select("id", { count: "exact", head: true }),
      supabase.from("reviews").select("id", { count: "exact", head: true }),
    ]);
    const countErrors = [postCount.error, responseCount.error, reviewCount.error].filter(Boolean);
    if (countErrors.length > 0) throw countErrors[0];

    const rangeEnd = offset + limit - 1;
    let items;
    let count;
    if (kind === "thoughts") {
      const result = await supabase
        .from("posts")
        .select("id, content, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(offset, rangeEnd);
      if (result.error) throw result.error;
      items = result.data ?? [];
      count = result.count ?? 0;
    } else if (kind === "responses") {
      const result = await supabase
        .from("responses")
        .select("id, post_id, content, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(offset, rangeEnd);
      if (result.error) throw result.error;
      const postIds = [...new Set((result.data ?? []).map((response) => response.post_id))];
      const parentResult = postIds.length > 0
        ? await supabase.from("posts").select("id, content").in("id", postIds)
        : { data: [], error: null };
      if (parentResult.error) throw parentResult.error;
      const parentContent = new Map((parentResult.data ?? []).map((post) => [post.id, post.content]));
      items = (result.data ?? []).map((response) => ({
        ...response,
        thoughtContent: parentContent.get(response.post_id) ?? "Original thought unavailable.",
      }));
      count = result.count ?? 0;
    } else {
      const result = await supabase
        .from("reviews")
        .select("id, display_name, content, stars, status, published_at, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(offset, rangeEnd);
      if (result.error) throw result.error;
      items = result.data ?? [];
      count = result.count ?? 0;
    }
    return json({
      kind,
      offset,
      limit,
      count,
      counts: {
        thoughts: postCount.count ?? 0,
        responses: responseCount.count ?? 0,
        reviews: reviewCount.count ?? 0,
      },
      items,
    }, 200, headers);
  }

  return json({ error: "Unknown action." }, 400, headers);
};

Deno.serve(async (request) => {
  const origin = request.headers.get("origin");
  const headers = headersFor(origin);

  if (request.method === "OPTIONS") {
    if (origin && !allowedOrigins.includes(origin)) {
      return new Response(null, { status: 403, headers });
    }
    return new Response("ok", { headers });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405, headers);
  }
  if (origin && !allowedOrigins.includes(origin)) {
    return json({ error: "Origin not allowed." }, 403, headers);
  }

  if (ingressSecret.length < 32) {
    return json({ error: "Requests are temporarily unavailable. Please try again." }, 503, headers);
  }
  const presented = new TextEncoder().encode(request.headers.get("X-Echora-Ingress-Secret") ?? "");
  if (presented.length !== ingressSecret.length || !timingSafeEqual(presented, ingressSecret)) {
    return json({ error: "Request must use the configured API entry point." }, 403, headers);
  }

  const contentType = (request.headers.get("content-type") ?? "")
    .split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return json({ error: "Content-Type must be application/json." }, 415, headers);
  }

  let payload: Record<string, unknown>;
  try {
    const maxBodyBytes = 16 * 1024;
    const contentLength = request.headers.get("content-length");
    if (contentLength !== null && !/^\d+$/.test(contentLength)) {
      return json({ error: "Invalid Content-Length header." }, 400, headers);
    }
    if (contentLength !== null && Number(contentLength) > maxBodyBytes) {
      return json({ error: "Request is too large." }, 413, headers);
    }

    const reader = request.body?.getReader();
    if (!reader) {
      return json({ error: "Request body is required." }, 400, headers);
    }

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBodyBytes) {
        try {
          await reader.cancel();
        } catch (error) {
          console.error("Could not stop an oversized request body:", error);
        }
        return json({ error: "Request is too large." }, 413, headers);
      }
      chunks.push(value);
    }

    const bodyBytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bodyBytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    let rawBody: string;
    try {
      rawBody = new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes);
    } catch {
      return json({ error: "Request body must be valid UTF-8." }, 400, headers);
    }

    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return json({ error: "Invalid request." }, 400, headers);
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid request." }, 400, headers);
  }

  try {
    const supabase = getSupabase();
    const action = typeof payload.action === "string" ? payload.action : "";
    if (action.startsWith("moderator-")) {
      return await handleModeratorAction(request, payload, action, supabase, headers);
    }
    const policy = Object.hasOwn(rateLimitPolicies, action) ? rateLimitPolicies[action] : undefined;
    const globalPolicy = Object.hasOwn(globalRateLimitPolicies, action)
      ? globalRateLimitPolicies[action]
      : undefined;

    if (!policy || !globalPolicy) {
      return json({ error: "Unknown action." }, 400, headers);
    }

    // Count admitted work separately from ingress attempts and browser limits.
    const admitWork = async () => {
      const bucket = await consumeRateLimit(
        supabase,
        await hash(`echora:global:${action}`),
        action,
        globalPolicy.maxRequests,
        globalPolicy.windowSeconds,
        null,
        false,
      );
      if (!bucket) {
        return json({ error: "Requests are temporarily unavailable. Please try again." }, 503, headers);
      }
      return bucket.allowed ? null : rateLimitedResponse(bucket.retry_after_seconds, headers);
    };

    const visitorToken = payload.visitorToken;
    if (!validVisitorToken(visitorToken)) {
      return json({ error: "A valid visitor token is required." }, 400, headers);
    }

    const isWriteAction = action === "create-post" || action === "respond" || action === "submit-review";
    let captchaToken: string | null = null;
    if (isWriteAction && payload.captchaToken !== undefined && payload.captchaToken !== null) {
      if (typeof payload.captchaToken !== "string" || payload.captchaToken.length < 1 || payload.captchaToken.length > 2048) {
        return json({ error: "Invalid human verification token." }, 400, headers);
      }
      captchaToken = payload.captchaToken;
    }

    if (action === "submit-review" && captchaToken === null) {
      if (!turnstileSecretKey) {
        console.error("Turnstile secret is not configured for review submissions.");
        return json({ error: "Human verification is temporarily unavailable." }, 503, headers);
      }
      return json(
        { error: "Complete the human verification check before publishing your review.", captchaRequired: true },
        428,
        headers,
      );
    }

    let captchaVerified = false;
    if (isWriteAction && captchaToken !== null) {
      if (!turnstileSecretKey) {
        console.error("Turnstile secret is not configured.");
        return json({ error: "Human verification is temporarily unavailable." }, 503, headers);
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      let verificationResponse: Response;
      try {
        verificationResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            secret: turnstileSecretKey,
            response: captchaToken,
            idempotency_key: crypto.randomUUID(),
          }),
          signal: controller.signal,
        });
      } catch (error) {
        console.error("Turnstile verification request failed:", error);
        return json({ error: "Human verification is temporarily unavailable. Please try again." }, 503, headers);
      } finally {
        clearTimeout(timeout);
      }

      if (!verificationResponse.ok) {
        console.error("Turnstile verification returned HTTP", verificationResponse.status);
        return json({ error: "Human verification is temporarily unavailable. Please try again." }, 503, headers);
      }

      let verification: { success?: unknown; hostname?: unknown; action?: unknown };
      try {
        verification = await verificationResponse.json();
      } catch (error) {
        console.error("Turnstile returned an invalid verification response:", error);
        return json({ error: "Human verification is temporarily unavailable. Please try again." }, 503, headers);
      }

      if (
        verification.success !== true ||
        verification.action !== action ||
        typeof verification.hostname !== "string" ||
        !allowedHostnames.includes(verification.hostname)
      ) {
        return json({ error: "Human verification failed. Please complete it and try again." }, 403, headers);
      }

      captchaVerified = true;
    }

    const rateLimit = await consumeRateLimit(
      supabase,
      await hash(`${action}:${visitorToken}`),
      action,
      policy.maxRequests,
      policy.windowSeconds,
      policy.challengeAfter ?? null,
      captchaVerified,
    );

    if (!rateLimit) {
      return json({ error: "Requests are temporarily unavailable. Please try again." }, 503, headers);
    }

    if (rateLimit.challenge_required) {
      if (!turnstileSecretKey) {
        console.error("Turnstile secret is not configured.");
        return json({ error: "Human verification is temporarily unavailable." }, 503, headers);
      }
      return json(
        { error: "Additional activity requires human verification. Complete the check, then submit again.", captchaRequired: true },
        428,
        headers,
      );
    }

    if (!rateLimit.allowed) {
      return rateLimitedResponse(rateLimit.retry_after_seconds, headers);
    }

    if (action === "create-post") {
      const content = normalizeUserText(payload.content, 2000);
      if (!content) {
        return json({ error: "Enter a thought containing 1 to 2,000 characters, with no control characters." }, 400, headers);
      }

      const denied = await admitWork();
      if (denied) return denied;

      const bytes = crypto.getRandomValues(new Uint8Array(18));
      const accessCode = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      const { data, error } = await supabase
        .from("posts")
        .insert({
          content,
          access_code_hash: await hash(accessCode),
          author_token_hash: await hash(visitorToken),
        })
        .select("id")
        .single();

      if (error) throw error;
      return json({ postId: data.id, accessCode }, 201, headers);
    }

    if (action === "next-post") {
      const excludedPostIds = payload.excludedPostIds === undefined ? [] : payload.excludedPostIds;
      if (
        !Array.isArray(excludedPostIds) ||
        excludedPostIds.length > 300 ||
        !excludedPostIds.every(validUuid)
      ) {
        return json({ error: "The excluded thought list is invalid." }, 400, headers);
      }

      const denied = await admitWork();
      if (denied) return denied;

      const { data, error } = await supabase.rpc("next_available_posts", {
        p_visitor_hash: await hash(visitorToken),
        p_excluded_post_ids: Array.from(new Set(excludedPostIds)),
      });
      if (error) throw error;
      const posts = data ?? [];
      return json({ posts, post: posts[0] ?? null }, 200, headers);
    }

    if (action === "respond") {
      const content = normalizeUserText(payload.content, 1000);
      if (!content || !validUuid(payload.postId)) {
        return json({ error: "Enter a response containing 1 to 1,000 characters, with no control characters." }, 400, headers);
      }

      const denied = await admitWork();
      if (denied) return denied;

      const { error } = await supabase.from("responses").insert({
        post_id: payload.postId,
        content,
        responder_token_hash: await hash(visitorToken),
      });
      if (error?.code === "23505") {
        return json({ error: "You have already responded to this thought." }, 409, headers);
      }
      if (error?.code === "23514") {
        return json({ error: "You cannot respond to a thought you posted." }, 409, headers);
      }
      if (error?.code === "23503") {
        return json({ error: "That thought is no longer available." }, 404, headers);
      }
      if (error) throw error;
      return json({ ok: true }, 201, headers);
    }

    if (action === "submit-review") {
      const content = normalizeUserText(payload.content, 2000);
      const words = content ? content.split(/\s+/u).filter(Boolean) : [];
      if (!content || words.length > 50) {
        return json({ error: "A review must contain 1 to 50 words, with no control characters." }, 400, headers);
      }

      const rawDisplayName = payload.displayName === undefined || payload.displayName === null
        ? ""
        : payload.displayName;
      const displayName = rawDisplayName === ""
        ? null
        : normalizeUserText(rawDisplayName, 80);
      if (rawDisplayName !== "" && !displayName) {
        return json({ error: "The display name is invalid." }, 400, headers);
      }

      const stars = typeof payload.stars === "number" ? payload.stars : Number.NaN;
      if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
        return json({ error: "Choose a rating from 1 to 5 stars." }, 400, headers);
      }

      const denied = await admitWork();
      if (denied) return denied;

      const { data, error } = await supabase
        .from("reviews")
        .insert({
          visitor_token_hash: await hash(visitorToken),
          display_name: displayName,
          content,
          stars,
          status: "published",
          published_at: new Date().toISOString(),
        })
        .select("id, status, created_at")
        .single();

      if (error) throw error;
      return json({ review: data, message: "Your review was published." }, 201, headers);
    }

    if (action === "list-reviews") {
      const requestedLimit = payload.limit === undefined ? 20 : payload.limit;
      const requestedOffset = payload.offset === undefined ? 0 : payload.offset;
      if (
        typeof requestedLimit !== "number" || !Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 50
        || typeof requestedOffset !== "number" || !Number.isInteger(requestedOffset) || requestedOffset < 0
      ) {
        return json({ error: "The review page parameters are invalid." }, 400, headers);
      }

      const denied = await admitWork();
      if (denied) return denied;

      const { data, error } = await supabase.rpc("list_published_reviews", {
        p_limit: requestedLimit,
        p_offset: requestedOffset,
      });
      if (error) throw error;
      return json({ reviews: data ?? [] }, 200, headers);
    }

    if (action === "retrieve") {
      const accessCode = typeof payload.accessCode === "string" ? payload.accessCode.trim().toLowerCase() : "";
      if (!/^[a-f0-9]{36}$/.test(accessCode)) {
        return json({ error: "That access code is not valid." }, 400, headers);
      }

      const denied = await admitWork();
      if (denied) return denied;

      const { data: post, error: postError } = await supabase
        .from("posts")
        .select("id, content, created_at")
        .eq("access_code_hash", await hash(accessCode))
        .maybeSingle();

      if (postError) throw postError;
      if (!post) {
        return json({ error: "That access code is not valid." }, 404, headers);
      }

      const { data: responses, error: responsesError } = await supabase
        .from("responses")
        .select("content, created_at")
        .eq("post_id", post.id)
        .order("created_at", { ascending: true });

      if (responsesError) throw responsesError;
      return json({ post, responses: responses ?? [] }, 200, headers);
    }

    return json({ error: "Unknown action." }, 400, headers);
  } catch (error) {
    console.error("Echora API request failed:", error);
    return json({ error: "The request could not be completed. Please try again." }, 500, headers);
  }
});
