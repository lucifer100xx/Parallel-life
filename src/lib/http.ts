import { NextResponse } from "next/server";
import { createRequestId, logger } from "@/lib/logger";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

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
    const firstIssue = err.issues[0];
    const fieldLabel = firstIssue?.path?.length ? firstIssue.path.join(".") : "input";
    return fail(
      "VALIDATION_ERROR",
      firstIssue
        ? `Please check "${fieldLabel}": ${firstIssue.message}`
        : "Invalid request input. Please review your answers and try again.",
      400,
      err.flatten().fieldErrors,
      requestId
    );
  }

  // Prisma connectivity & schema diagnostics (without leaking credentials)
  if (err instanceof Prisma.PrismaClientInitializationError) {
    logger.error(`Database connection error in ${context}`, { requestId, code: err.errorCode });
    return fail(
      "DATABASE_UNAVAILABLE",
      "The database is currently unreachable. Make sure PostgreSQL is running (run `npm run db:start` locally) and retry.",
      503,
      undefined,
      requestId
    );
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    logger.error(`Prisma known error in ${context}`, { requestId, code: err.code });
    if (err.code === "P1001" || err.code === "P1002") {
      return fail(
        "DATABASE_UNAVAILABLE",
        "The database server could not be reached. Please ensure PostgreSQL is started and retry.",
        503,
        undefined,
        requestId
      );
    }
    if (err.code === "P2021" || err.code === "P2022") {
      return fail(
        "DATABASE_MIGRATION_REQUIRED",
        "Database schema is out of sync. Please run `npm run db:migrate` and `npm run db:seed`, then retry.",
        503,
        undefined,
        requestId
      );
    }
    if (err.code === "P2028") {
      return fail(
        "REQUEST_TIMEOUT",
        "The story request timed out while saving. Please click Retry—your progress is preserved.",
        503,
        undefined,
        requestId
      );
    }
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
      "Guest sessions can keep up to 3 active parallel stories. Register a free account to save your stories and create unlimited new ones.",
      403,
      undefined,
      requestId
    );
  }

  logger.error(`Route error in ${context}`, { requestId, error: message });
  return fail(
    "INTERNAL_ERROR",
    "We hit a temporary hiccup preparing your scene. Your answers are safe—please click Retry.",
    500,
    undefined,
    requestId
  );
}

export function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "127.0.0.1";
}
