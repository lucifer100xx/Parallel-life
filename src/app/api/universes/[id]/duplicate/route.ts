import { z } from "zod";
import { prisma } from "@/lib/db";
import { isOwnedByActor, requireActor } from "@/lib/auth";
import { branchUniverseFromNode } from "@/lib/simulation-service";
import { ok, handleRouteError } from "@/lib/http";

const DuplicateSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  })
  .optional();

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const body = DuplicateSchema.parse(await request.json().catch(() => ({}))) ?? {};

    const source = await prisma.universe.findUnique({
      where: { id },
      include: { timelineNodes: { orderBy: { sequenceIndex: "desc" }, take: 1 } },
    });
    if (!source) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(source, actor)) throw new Error("FORBIDDEN");
    const lastNode = source.timelineNodes[0];
    if (!lastNode) throw new Error("NOT_FOUND");

    const duplicated = await branchUniverseFromNode(
      id,
      lastNode.id,
      {
        name: body.name || `${source.name} (Copy)`,
        color: body.color || "#F5C478",
        description: `Duplicated from "${source.name}" at age ${source.currentAge}.`,
      },
      actor
    );

    return ok({ universe: duplicated }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/universes/[id]/duplicate");
  }
}
