const path = "/functions/v1/echora-api";
const originHeader = "X-Echora-Ingress-Secret";

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowed = (env.APP_ORIGINS ?? "").split(",").some((value) => value.trim() === origin);
    const headers = new Headers({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Vary": "Origin",
    });
    if (allowed) headers.set("Access-Control-Allow-Origin", origin);
    const error = (status, message, extra = {}) => Response.json(
      { error: message, ...extra }, { status, headers },
    );

    if (new URL(request.url).pathname !== path) return error(404, "Not found.");
    if (origin && !allowed) return error(403, "Origin not allowed.");
    if (request.method === "OPTIONS") {
      headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
      headers.set("Access-Control-Allow-Headers", "content-type, apikey");
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "POST") return error(405, "Method not allowed.");

    // Cloudflare sets this at its edge. Never trust client forwarding headers.
    const clientIp = request.headers.get("CF-Connecting-IP");
    if (!clientIp || (env.ECHORA_INGRESS_SECRET ?? "").length < 32 || !env.SUPABASE_API_URL) {
      return error(503, "Requests are temporarily unavailable. Please try again.");
    }

    try {
      const { success } = await env.API_ATTEMPTS.limit({ key: clientIp });
      if (!success) {
        headers.set("Retry-After", "60");
        headers.set("Access-Control-Expose-Headers", "Retry-After");
        return error(429, "You have made too many requests. Please try again later.", { retryAfterSeconds: 60 });
      }

      const upstreamHeaders = new Headers({
        [originHeader]: env.ECHORA_INGRESS_SECRET,
        "X-Echora-Client-IP": clientIp,
      });
      for (const name of ["Content-Type", "Content-Length", "Origin", "apikey"]) {
        const value = request.headers.get(name);
        if (value !== null) upstreamHeaders.set(name, value);
      }
      const response = await fetch(env.SUPABASE_API_URL, {
        method: "POST", headers: upstreamHeaders, body: request.body, redirect: "error",
      });
      for (const name of ["Content-Type", "Retry-After"]) {
        const value = response.headers.get(name);
        if (value !== null) headers.set(name, value);
      }
      if (headers.has("Retry-After")) headers.set("Access-Control-Expose-Headers", "Retry-After");
      return new Response(response.body, { status: response.status, headers });
    } catch (cause) {
      console.error("Echora ingress upstream request failed:", cause);
      return error(503, "Requests are temporarily unavailable. Please try again.");
    }
  },
};
