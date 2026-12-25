import { prisma } from "@/lib/db";
import { buildOwnerFilter, requireActor } from "@/lib/auth";
import { ok, fail, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const actor = await requireActor();
    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get("ids") || "";
    const ids = idsParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);

    if (ids.length < 2) {
      return fail("MIN_TWO_REQUIRED", "Select at least two universes to compare.", 400);
    }

    const universes = await prisma.universe.findMany({
      where: {
        id: { in: ids },
        ...buildOwnerFilter(actor),
      },
      include: {
        character: { select: { name: true, birthYear: true, district: true, division: true } },
        lifeState: true,
        timelineNodes: {
          orderBy: { sequenceIndex: "asc" },
          select: {
            id: true,
            age: true,
            year: true,
            chapter: true,
            eventTitleEn: true,
            eventTitleBn: true,
            choiceLabelEn: true,
            choiceLabelBn: true,
            location: true,
            isTurningPoint: true,
          },
        },
        milestones: { orderBy: { age: "asc" } },
        relationships: true,
      },
    });

    if (universes.length < 2) {
      return fail("NOT_FOUND", "Could not find at least two owned universes for comparison.", 404);
    }

    return ok({
      universes,
      comparisonNote:
        "ParallelLife compares alternate timelines to illuminate trade-offs—never to declare one life a universal winner.",
    });
  } catch (err) {
    return handleRouteError(err, "GET /api/universes/compare");
  }
}
