import crypto from "crypto";

const REDACT_KEYS = new Set([
  "password",
  "passwordHash",
  "token",
  "tokenHash",
  "cookie",
  "authorization",
  "journalContent",
  "content",
  "apiKey",
  "secret",
]);

function sanitizeMeta(meta?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta)) {
    if (REDACT_KEYS.has(k) || k.toLowerCase().includes("secret") || k.toLowerCase().includes("password")) {
      clean[k] = "[REDACTED]";
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      clean[k] = sanitizeMeta(v as Record<string, unknown>);
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

export function createRequestId(): string {
  return crypto.randomBytes(8).toString("hex");
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    if (process.env.NODE_ENV === "test") return;
    console.info(
      JSON.stringify({
        level: "info",
        ts: new Date().toISOString(),
        message,
        ...(meta ? { meta: sanitizeMeta(meta) } : {}),
      })
    );
  },
  warn(message: string, meta?: Record<string, unknown>) {
    console.warn(
      JSON.stringify({
        level: "warn",
        ts: new Date().toISOString(),
        message,
        ...(meta ? { meta: sanitizeMeta(meta) } : {}),
      })
    );
  },
  error(message: string, meta?: Record<string, unknown>) {
    console.error(
      JSON.stringify({
        level: "error",
        ts: new Date().toISOString(),
        message,
        ...(meta ? { meta: sanitizeMeta(meta) } : {}),
      })
    );
  },
};
