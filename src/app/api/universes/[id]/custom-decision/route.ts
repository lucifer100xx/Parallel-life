import { z } from "zod";
import { requireActor } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  getCinematicStateForUniverse,
  submitCinematicDecision,
} from "@/lib/story-director";
import { ok, fail, handleRouteError, getClientIp } from "@/lib/http";

export const dynamic = "force-dynamic";

const DecisionSchema = z.object({
  sceneCode: z.string().min(2).max(120),
  choiceId: z.string().min(1).max(60).optional(),
  customDecisionText: z.string().max(420).optional(),
  idempotencyKey: z.string().min(4).max(120),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const state = await getCinematicStateForUniverse(id, actor);
    return ok(state);
  } catch (err) {
    return handleRouteError(err, "GET /api/universes/[id]/custom-decision");
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const ip = getClientIp(request);
    const rl = checkRateLimit(`cinema:${actor.userId || actor.guestSessionId || ip}`, 100, 60 * 1000);
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many story actions. Please pause briefly.", 429);
    }

    const { id } = await context.params;
    const body = DecisionSchema.parse(await request.json());

    if (!body.choiceId && (!body.customDecisionText || !body.customDecisionText.trim())) {
      return fail("CHOICE_REQUIRED", "Select a choice or write your own decision.", 400);
    }

    const result = await submitCinematicDecision({
      universeId: id,
      sceneCode: body.sceneCode,
      choiceId: body.choiceId,
      customDecisionText: body.customDecisionText,
      idempotencyKey: body.idempotencyKey,
      actor,
    });

    if (result.status === "BLOCKED") {
      return fail("UNSAFE_DECISION", result.messageEn, 400, { messageBn: result.messageBn });
    }

    if (result.status === "NEEDS_CLARIFICATION") {
      return ok({
        needsClarification: true,
        clarificationEn: result.clarificationEn,
        clarificationBn: result.clarificationBn,
        clarificationBanglish: result.clarificationBanglish,
      });
    }

    const nextState = await getCinematicStateForUniverse(id, actor);

    return ok({
      needsClarification: false,
      idempotentReplay: result.idempotentReplay,
      node: result.node,
      consequenceScene: result.consequenceScene,
      next: nextState,
    });
  } catch (err) {
    return handleRouteError(err, "POST /api/universes/[id]/custom-decision");
  }
}
