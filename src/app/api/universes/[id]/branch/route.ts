import { z } from "zod";
import { requireActor } from "@/lib/auth";
import { branchUniverseFromNode } from "@/lib/simulation-service";
import { ok, handleRouteError } from "@/lib/http";

const BranchSchema = z.object({
  nodeId: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  description: z.string().trim().max(400).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const body = BranchSchema.parse(await request.json());

    const childUniverse = await branchUniverseFromNode(
      id,
      body.nodeId,
      { name: body.name, color: body.color, description: body.description },
      actor
    );

    return ok({ universe: childUniverse }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/universes/[id]/branch");
  }
}
