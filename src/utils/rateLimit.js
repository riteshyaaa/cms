// Simple in-memory sliding-window rate limiter.
// Best-effort per server instance (serverless instances each have their own window).
// For multi-instance deployments, swap this for a shared store (e.g. Upstash Redis).
const buckets = new Map();

export default function rateLimit(key, limit = 30, windowMs = 60_000) {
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
}

export const clientKey = (request, scope) => {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = (forwarded ? forwarded.split(",")[0].trim() : null) || "unknown";
  return `${scope}:${ip}`;
};
