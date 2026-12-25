import { z } from "zod";
import { prisma } from "@/lib/db";
import { generateOpaqueToken, hashPassword, hashToken } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { ok, fail, handleRouteError, getClientIp } from "@/lib/http";

const RequestResetSchema = z.object({
  action: z.literal("request"),
  email: z.string().trim().email(),
});

const ConfirmResetSchema = z.object({
  action: z.literal("confirm"),
  token: z.string().min(10),
  newPassword: z.string().min(8).max(128),
});

const PayloadSchema = z.discriminatedUnion("action", [
  RequestResetSchema,
  ConfirmResetSchema,
]);

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`pwreset:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many password reset requests.", 429);
    }

    const body = PayloadSchema.parse(await request.json());

    if (body.action === "request") {
      const user = await prisma.user.findUnique({
        where: { email: body.email.toLowerCase() },
        select: { id: true },
      });
      if (user) {
        const raw = generateOpaqueToken(24);
        await prisma.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash: hashToken(raw),
            expiresAt: new Date(Date.now() + 3600 * 1000),
          },
        });
      }
      // Never reveal whether email exists
      return ok({
        message: "If an account exists for that email, a password reset link has been issued.",
      });
    }

    const tokenRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(body.token) },
    });
    if (!tokenRecord || tokenRecord.usedAt || tokenRecord.expiresAt <= new Date()) {
      return fail("INVALID_TOKEN", "Reset token is invalid or expired.", 400);
    }

    const passwordHash = await hashPassword(body.newPassword);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: tokenRecord.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: { usedAt: new Date() },
      }),
      prisma.session.deleteMany({ where: { userId: tokenRecord.userId } }),
    ]);

    return ok({ reset: true });
  } catch (err) {
    return handleRouteError(err, "POST /api/auth/password-reset");
  }
}
