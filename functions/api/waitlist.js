// Cloudflare Pages Function: POST /api/waitlist
// Needs a KV namespace bound as WAITLIST. No secrets are used.
// Stores one key per lowercase email: "email:<addr>" -> ISO timestamp (also in KV metadata).

const MAX_EMAIL = 254;
const MAX_LOCAL = 64;
const MAX_BODY = 2048;
const RATE_LIMIT = 5; // submissions per hour per visitor
const RATE_TTL = 3600;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length === 0 || email.length > MAX_EMAIL) return null;
  if (!EMAIL_RE.test(email)) return null;
  if (email.split("@")[0].length > MAX_LOCAL) return null;
  return email;
}

export function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  const self = new URL(request.url).origin;
  if (origin) return origin === self;
  return request.headers.get("Sec-Fetch-Site") === "same-origin";
}

async function visitorKey(request) {
  // Hash the IP so the raw address is never stored. The counter expires in one hour.
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const bytes = new TextEncoder().encode(ip);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return "rl:" + hex.slice(0, 32);
}

// shortcut: KV is eventually consistent, so this limit is approximate; use Cloudflare rate limiting rules if abused.
async function overLimit(kv, key) {
  const count = parseInt((await kv.get(key)) || "0", 10) || 0;
  if (count >= RATE_LIMIT) return true;
  await kv.put(key, String(count + 1), { expirationTtl: RATE_TTL });
  return false;
}

function reply(request, status, code, body) {
  const wantsJson = (request.headers.get("Accept") || "").includes("application/json");
  if (wantsJson) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
  // No-JS form post: send the browser back to the page with a status.
  const url = new URL("/", request.url);
  url.searchParams.set("waitlist", code);
  url.hash = "waitlist";
  return new Response(null, { status: 303, headers: { Location: url.toString(), "Cache-Control": "no-store" } });
}

async function readFields(request) {
  const length = parseInt(request.headers.get("Content-Length") || "0", 10);
  if (length > MAX_BODY) return { tooBig: true };
  const type = request.headers.get("Content-Type") || "";
  const text = await request.text();
  if (text.length > MAX_BODY) return { tooBig: true };
  if (type.includes("application/json")) {
    try {
      const data = JSON.parse(text);
      return { fields: data && typeof data === "object" ? data : {} };
    } catch {
      return { fields: {} };
    }
  }
  return { fields: Object.fromEntries(new URLSearchParams(text)) };
}

export async function handleWaitlist(request, env) {
  if (!isSameOrigin(request)) {
    return reply(request, 403, "error", { ok: false, error: "forbidden" });
  }
  const kv = env && env.WAITLIST;
  if (!kv) return reply(request, 500, "error", { ok: false, error: "not_configured" });

  const { fields, tooBig } = await readFields(request);
  if (tooBig) return reply(request, 413, "invalid", { ok: false, error: "too_large" });

  // Honeypot: real visitors never fill "website". Pretend success, store nothing.
  if (typeof fields.website === "string" && fields.website !== "") {
    return reply(request, 200, "joined", { ok: true, status: "joined" });
  }

  const email = normalizeEmail(fields.email);
  if (!email) return reply(request, 400, "invalid", { ok: false, error: "invalid_email" });

  if (await overLimit(kv, await visitorKey(request))) {
    return reply(request, 429, "limited", { ok: false, error: "rate_limited" });
  }

  const key = "email:" + email;
  if ((await kv.get(key)) !== null) {
    return reply(request, 200, "duplicate", { ok: true, status: "duplicate" });
  }
  const createdAt = new Date().toISOString();
  await kv.put(key, createdAt, { metadata: { createdAt } });
  return reply(request, 201, "joined", { ok: true, status: "joined" });
}

export async function onRequestPost(context) {
  try {
    return await handleWaitlist(context.request, context.env);
  } catch {
    return reply(context.request, 500, "error", { ok: false, error: "server_error" });
  }
}

export function onRequest() {
  return new Response(JSON.stringify({ ok: false, error: "method_not_allowed" }), {
    status: 405,
    headers: { "Content-Type": "application/json", Allow: "POST" },
  });
}
