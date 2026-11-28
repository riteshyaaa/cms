import { logger } from "@/lib/logger";

const DEFAULT_ORIGIN = "http://localhost:3000";

// Canonical site origin. Prefers explicit env, then Vercel's deployment URL.
// NOTE: NEXT_PUBLIC_SITE_URL must be set in production for sitemap/robots to
// reference the real domain (e.g. https://blog.example.com).
export const siteUrl = () => {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (explicit) return explicit;

  const authUrl = process.env.AUTH_URL?.replace(/\/$/, "");
  if (authUrl) return authUrl;

  const vercel = process.env.VERCEL_URL?.replace(/\/$/, "");
  if (vercel) return `https://${vercel}`;

  if (process.env.NODE_ENV === "production") {
    logger.warn("[site] NEXT_PUBLIC_SITE_URL is not set — sitemap/robots will point at localhost");
  }
  return DEFAULT_ORIGIN;
};
