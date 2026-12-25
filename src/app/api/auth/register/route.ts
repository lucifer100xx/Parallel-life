import { z } from "zod";
import { prisma } from "@/lib/db";
import { generateOpaqueToken, hashPassword, hashToken } from "@/lib/crypto";
import {
  createUserSession,
  getActiveGuestFromCookie,
  migrateGuestSessionToUser,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { ok, fail, handleRouteError, getClientIp } from "@/lib/http";

const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  locale: z.enum(["en", "bn"]).optional(),
  theme: z.enum(["midnight", "memories"]).optional(),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`register:${ip}`, 15, 15 * 60 * 1000);
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many registration attempts. Please try again later.", 429);
    }

    const body = RegisterSchema.parse(await request.json());
    const normalizedEmail = body.email.toLowerCase();

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existing) {
      return fail("EMAIL_IN_USE", "An account with this email already exists.", 409);
    }

    const passwordHash = await hashPassword(body.password);
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: normalizedEmail,
        passwordHash,
        locale: body.locale ?? "en",
        theme: body.theme ?? "midnight",
        role: "USER",
        status: "ACTIVE",
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        locale: true,
        theme: true,
        emailVerifiedAt: true,
        aiConsentGranted: true,
        createdAt: true,
      },
    });

    // Issue single-use email verification token
    const verifyRaw = generateOpaqueToken(24);
    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(verifyRaw),
        expiresAt: new Date(Date.now() + 24 * 3600 * 1000),
      },
    });

    // Transactionally migrate any active guest session progress to this registered user
    const activeGuest = await getActiveGuestFromCookie();
    let migration = { migratedCharacters: 0, migratedUniverses: 0, migratedRecaps: 0 };
    if (activeGuest) {
      migration = await migrateGuestSessionToUser(activeGuest.id, user.id);
    }

    await createUserSession(user.id, {
      userAgent: request.headers.get("user-agent"),
      ipAddress: ip,
    });

    return ok({ user, migration }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/auth/register");
  }
}
