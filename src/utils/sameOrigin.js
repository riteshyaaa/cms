// Verifies the mutation request originated from this site.
// SameSite=Lax cookies are the primary CSRF defense; this is defense-in-depth.
export default function sameOrigin(request) {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && !["same-origin", "same-site", "none"].includes(secFetchSite)) {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    // Non-browser clients and same-origin form posts may omit Origin;
    // SameSite=Lax cookies still apply.
    return true;
  }
  try {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
