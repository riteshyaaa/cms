// Next.js instrumentation hook — runs once on server startup.
// Sentry is only enabled when SENTRY_DSN is set; otherwise this is a no-op.
export async function register() {
  if (!process.env.SENTRY_DSN) {
    return;
  }

  const Sentry = await import("@sentry/nextjs");
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    environment: process.env.NODE_ENV,
  });
}

// Capture errors that escape route handlers / RSC boundaries
export async function onRequestError(error, request, context) {
  if (!process.env.SENTRY_DSN) {
    return;
  }
  const Sentry = await import("@sentry/nextjs");
  Sentry.captureRequestError(error, request, context);
}
