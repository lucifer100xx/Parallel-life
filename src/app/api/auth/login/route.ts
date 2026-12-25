import { z } from "zod";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/crypto";
import {
  createUserSession,
  getActiveGuestFromCookie,
  migrateGuestSessionToUser,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { ok, fail, handleRouteError, getClientIp } from "@/lib/http";

const LoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(128),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`login:${ip}`, 20, 15 * 60 * 1000);
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many login attempts. Please wait a few minutes.", 429);
    }

    const body = LoginSchema.parse(await request.json());
    const normalizedEmail = body.email.toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.passwordHash) {
      return fail("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }

    const valid = await verifyPassword(body.password, user.passwordHash);
    if (!valid) {
      return fail("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }

    if (user.status === "SUSPENDED") {
      return fail("ACCOUNT_SUSPENDED", "This account has been suspended. Please contact support.", 403);
    }

    // Migrate guest progress into user account without overwriting existing progress
    const activeGuest = await getActiveGuestFromCookie();
    let migration = { migratedCharacters: 0, migratedUniverses: 0, migratedRecaps: 0 };
    if (activeGuest) {
      migration = await migrateGuestSessionToUser(activeGuest.id, user.id);
    }

    await createUserSession(user.id, {
      userAgent: request.headers.get("user-agent"),
      ipAddress: ip,
    });

    return ok({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        locale: user.locale,
        theme: user.theme,
        emailVerifiedAt: user.emailVerifiedAt,
        aiConsentGranted: user.aiConsentGranted,
        createdAt: user.createdAt,
      },
      migration,
    });
  } catch (err) {
    return handleRouteError(err, "POST /api/auth/login");
  }
}
