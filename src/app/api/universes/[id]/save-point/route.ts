import { z } from "zod";
import { prisma } from "@/lib/db";
import { isOwnedByActor, requireActor } from "@/lib/auth";
import { ok, handleRouteError } from "@/lib/http";

const SavePointSchema = z.object({
  nodeId: z.string().min(1),
  label: z.string().trim().min(1).max(80),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const body = SavePointSchema.parse(await request.json());

    const universe = await prisma.universe.findUnique({ where: { id } });
    if (!universe) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(universe, actor)) throw new Error("FORBIDDEN");

    const node = await prisma.timelineNode.findFirst({
      where: { id: body.nodeId, universeId: id },
    });
    if (!node) throw new Error("NOT_FOUND");

    const updated = await prisma.timelineNode.update({
      where: { id: node.id },
      data: { isSavePoint: true, savePointLabel: body.label },
    });

    return ok({ node: updated });
  } catch (err) {
    return handleRouteError(err, "POST /api/universes/[id]/save-point");
  }
}
