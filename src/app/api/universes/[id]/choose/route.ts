import { z } from "zod";
import { requireActor } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getNextEventForUniverse, submitChoiceForUniverse } from "@/lib/simulation-service";
import { ok, fail, handleRouteError, getClientIp } from "@/lib/http";

const ChoiceSubmitSchema = z.object({
  eventCode: z.string().min(2).max(100),
  choiceId: z.string().min(1).max(60),
  idempotencyKey: z.string().min(4).max(120),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const ip = getClientIp(request);
    const rl = checkRateLimit(`choose:${actor.userId || actor.guestSessionId || ip}`, 120, 60 * 1000);
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many story actions in a short period. Please pause a moment.", 429);
    }

    const { id } = await context.params;
    const body = ChoiceSubmitSchema.parse(await request.json());

    const result = await submitChoiceForUniverse(
      id,
      body.eventCode,
      body.choiceId,
      body.idempotencyKey,
      actor
    );

    const refreshed = await getNextEventForUniverse(id, actor);

    return ok({
      node: result.node,
      idempotentReplay: result.idempotentReplay,
      triggeredButterfly: result.triggeredButterfly,
      universe: refreshed.universe,
      nextEvent: refreshed.nextEvent,
      lifeState: refreshed.state,
    });
  } catch (err) {
    return handleRouteError(err, "POST /api/universes/[id]/choose");
  }
}
