import { z } from "zod";
import { createOrReuseGuestSession, GUEST_MAX_UNIVERSES } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { ok, fail, handleRouteError, getClientIp } from "@/lib/http";

const GuestInitSchema = z
  .object({
    locale: z.enum(["en", "bn"]).optional(),
    theme: z.enum(["midnight", "memories"]).optional(),
  })
  .optional();

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`guest:${ip}`, 30, 15 * 60 * 1000);
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many guest session requests. Please try again shortly.", 429);
    }

    const raw = await request.json().catch(() => ({}));
    const body = GuestInitSchema.parse(raw) ?? {};
    const guest = await createOrReuseGuestSession(
      ip,
      body.locale ?? "en",
      body.theme ?? "midnight"
    );

    return ok(
      {
        guestSession: {
          id: guest.id,
          locale: guest.locale,
          theme: guest.theme,
          expiresAt: guest.expiresAt,
          maxUniverses: GUEST_MAX_UNIVERSES,
        },
      },
      201
    );
  } catch (err) {
    return handleRouteError(err, "POST /api/auth/guest");
  }
}
