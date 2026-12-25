import { z } from "zod";
import crypto from "crypto";
import { requireActor } from "@/lib/auth";
import { createSeededRng } from "@/domain/simulation/engine";
import { getNextEventForUniverse, submitChoiceForUniverse } from "@/lib/simulation-service";
import { ok, handleRouteError } from "@/lib/http";

const FastForwardSchema = z.object({
  steps: z.number().int().min(1).max(5).default(3),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const { steps } = FastForwardSchema.parse(await request.json().catch(() => ({})));

    const completedNodes = [];
    for (let i = 0; i < steps; i++) {
      const { universe, nextEvent } = await getNextEventForUniverse(id, actor);
      if (!nextEvent) break;
      const rng = createSeededRng(universe.seed, universe.timelineNodes.length + i + 99);
      const chosen = nextEvent.choices[Math.floor(rng() * nextEvent.choices.length)];
      const idemKey = `ff_${crypto.randomBytes(8).toString("hex")}`;
      const res = await submitChoiceForUniverse(id, nextEvent.code, chosen.id, idemKey, actor);
      completedNodes.push(res.node);
    }

    const refreshed = await getNextEventForUniverse(id, actor);
    return ok({
      stepsCompleted: completedNodes.length,
      nodes: completedNodes,
      universe: refreshed.universe,
      nextEvent: refreshed.nextEvent,
      lifeState: refreshed.state,
    });
  } catch (err) {
    return handleRouteError(err, "POST /api/universes/[id]/fast-forward");
  }
}
