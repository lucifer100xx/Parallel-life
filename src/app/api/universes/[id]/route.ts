import { z } from "zod";
import { prisma } from "@/lib/db";
import { isOwnedByActor, requireActor } from "@/lib/auth";
import { getNextEventForUniverse } from "@/lib/simulation-service";
import { ok, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

const UpdateUniverseSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  description: z.string().trim().max(400).nullable().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  status: z.enum(["ACTIVE", "PAUSED", "COMPLETED"]).optional(),
  customArchetypeTitle: z.string().trim().max(60).nullable().optional(),
  hideArchetype: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const { universe, nextEvent, state } = await getNextEventForUniverse(id, actor);
    return ok({ universe, nextEvent, lifeState: state });
  } catch (err) {
    return handleRouteError(err, "GET /api/universes/[id]");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const body = UpdateUniverseSchema.parse(await request.json());

    const existing = await prisma.universe.findUnique({ where: { id } });
    if (!existing) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(existing, actor)) throw new Error("FORBIDDEN");

    const updated = await prisma.universe.update({
      where: { id },
      data: body,
    });
    return ok({ universe: updated });
  } catch (err) {
    return handleRouteError(err, "PATCH /api/universes/[id]");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;

    const existing = await prisma.universe.findUnique({ where: { id } });
    if (!existing) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(existing, actor)) throw new Error("FORBIDDEN");

    await prisma.universe.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (err) {
    return handleRouteError(err, "DELETE /api/universes/[id]");
  }
}
