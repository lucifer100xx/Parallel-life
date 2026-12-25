import { NextResponse } from "next/server";
import { createRequestId, logger } from "@/lib/logger";
import { ZodError } from "zod";

export function ok<T>(data: T, status = 200, requestId = createRequestId()) {
  const res = NextResponse.json({ ok: true, data, requestId }, { status });
  res.headers.set("x-request-id", requestId);
  return res;
}

export function fail(
  code: string,
  message: string,
  status = 400,
  details?: unknown,
  requestId = createRequestId()
) {
  const res = NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
      requestId,
    },
    { status }
  );
  res.headers.set("x-request-id", requestId);
  return res;
}

export function handleRouteError(err: unknown, context: string, requestId = createRequestId()) {
  if (err instanceof ZodError) {
    return fail(
      "VALIDATION_ERROR",
      "Invalid request input.",
      400,
      err.flatten().fieldErrors,
      requestId
    );
  }
  const message = err instanceof Error ? err.message : "Unexpected server error";
  if (message === "UNAUTHORIZED") {
    return fail("UNAUTHORIZED", "Authentication required.", 401, undefined, requestId);
  }
  if (message === "FORBIDDEN") {
    return fail("FORBIDDEN", "You do not have permission to access this resource.", 403, undefined, requestId);
  }
  if (message === "NOT_FOUND") {
    return fail("NOT_FOUND", "Requested resource was not found.", 404, undefined, requestId);
  }
  if (message === "GUEST_LIMIT_REACHED") {
    return fail(
      "GUEST_LIMIT_REACHED",
      "Guest accounts are limited in universe count. Register a free account to keep your progress and create unlimited universes.",
      403,
      undefined,
      requestId
    );
  }
  logger.error(`Route error in ${context}`, { requestId, error: message });
  return fail("INTERNAL_ERROR", "An unexpected error occurred.", 500, undefined, requestId);
}

export function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "127.0.0.1";
}
