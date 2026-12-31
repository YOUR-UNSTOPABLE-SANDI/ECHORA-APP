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
