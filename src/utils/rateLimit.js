import { logger } from "@/lib/logger";
// Rate limiter with two drivers, selected by environment:
//
// 1. Upstash Redis REST (multi-instance / serverless safe):
//      set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
//    Uses fixed-window INCR + EXPIRE via the Upstash REST API — no extra deps.
//
// 2. In-memory Map (single-instance fallback / local dev). Not suitable
//    across multiple server instances.
//
// Both are async. Callers must `await`.

const buckets = new Map();

const memoryRateLimit = (key, limit, windowMs) => {
  const now = Date.now();

  // Prevent unbounded memory growth.
  if (buckets.size > 5000) {
    buckets.clear();
  }

  const timestamps = (buckets.get(key) || []).filter((t) => now - t < windowMs);

  if (timestamps.length >= limit) {
    buckets.set(key, timestamps);
    const retryAfter = Math.max(1, Math.ceil((windowMs - (now - timestamps[0])) / 1000));
    return { success: false, retryAfter };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);
  return { success: true };
};

const upstashRateLimit = async (key, limit, windowMs) => {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));

  const response = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, windowSeconds, "NX"],
    ]),
  });

  if (!response.ok) {
    // Fail open on Redis errors so a limiter outage can't take the API down,
    // but log it.
    logger.error("[rateLimit] Upstash request failed", undefined, { status: response.status });
    return { success: true };
  }

  const body = await response.json();
  const count = Number(body?.[0]?.result ?? 1);

  if (count > limit) {
    return { success: false, retryAfter: windowSeconds };
  }
  return { success: true };
};

export default async function rateLimit(key, limit = 30, windowMs = 60_000) {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    return upstashRateLimit(key, limit, windowMs);
  }
  return memoryRateLimit(key, limit, windowMs);
}

export const clientKey = (request, scope) => {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = (forwarded ? forwarded.split(",")[0].trim() : null) || "unknown";
  return `${scope}:${ip}`;
};
