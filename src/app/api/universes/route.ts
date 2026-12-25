import { prisma } from "@/lib/db";
import { buildOwnerFilter, requireActor } from "@/lib/auth";
import { ok, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const actor = await requireActor();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("q")?.trim();
    const includeReal = searchParams.get("includeReal") === "true";

    const universes = await prisma.universe.findMany({
      where: {
        ...buildOwnerFilter(actor),
        ...(includeReal ? {} : { isRealLife: false }),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { currentLocation: { contains: search, mode: "insensitive" } },
                { character: { name: { contains: search, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      orderBy: { updatedAt: "desc" },
      include: {
        character: {
          select: {
            id: true,
            name: true,
            mode: true,
            birthYear: true,
            district: true,
            division: true,
            settlementType: true,
          },
        },
        lifeState: true,
        parentUniverse: { select: { id: true, name: true, color: true } },
        _count: {
          select: {
            timelineNodes: true,
            milestones: true,
            childUniverses: true,
          },
        },
      },
    });

    return ok({ universes });
  } catch (err) {
    return handleRouteError(err, "GET /api/universes");
  }
}
