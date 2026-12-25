import { getAuthContext, GUEST_MAX_UNIVERSES } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ok, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const ctx = await getAuthContext();
    let universeCount = 0;
    if (ctx.user) {
      universeCount = await prisma.universe.count({
        where: { userId: ctx.user.id, isRealLife: false },
      });
    } else if (ctx.guestSession) {
      universeCount = await prisma.universe.count({
        where: { guestSessionId: ctx.guestSession.id, isRealLife: false },
      });
    }

    return ok({
      actorType: ctx.actorType,
      user: ctx.user,
      guestSession: ctx.guestSession
        ? {
            id: ctx.guestSession.id,
            locale: ctx.guestSession.locale,
            theme: ctx.guestSession.theme,
            expiresAt: ctx.guestSession.expiresAt,
            maxUniverses: GUEST_MAX_UNIVERSES,
          }
        : null,
      universeCount,
      googleOAuthEnabled: Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ),
    });
  } catch (err) {
    return handleRouteError(err, "GET /api/auth/me");
  }
}
