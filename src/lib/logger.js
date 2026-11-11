// Structured JSON logger — searchable in any log drain (Vercel, Datadog, etc.)
// without adding dependencies. For richer telemetry (traces, breadcrumbs),
// layer Sentry/OpenTelemetry on top later.
const write = (level, msg, meta) => {
  const entry = {
    level,
    msg,
    time: new Date().toISOString(),
    ...meta,
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
};

const serializeError = (error) =>
  error instanceof Error
    ? { errorName: error.name, errorMessage: error.message, stack: error.stack }
    : { errorMessage: "Unknown error", detail: String(error) };

export const logger = {
  info: (msg, meta) => write("info", msg, meta),
  warn: (msg, meta) => write("warn", msg, meta),
  error: (msg, error, meta) => write("error", msg, { ...serializeError(error), ...meta }),
};
