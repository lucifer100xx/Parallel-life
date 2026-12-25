import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const [characters, universes, journals, recaps, publicShares] = await Promise.all([
      prisma.characterProfile.findMany({ where: { userId: user.id } }),
      prisma.universe.findMany({
        where: { userId: user.id },
        include: {
          lifeState: true,
          timelineNodes: { orderBy: { sequenceIndex: "asc" } },
          milestones: true,
          relationships: true,
        },
      }),
      prisma.journal.findMany({ where: { userId: user.id } }),
      prisma.recap.findMany({ where: { userId: user.id } }),
      prisma.publicShare.findMany({ where: { userId: user.id } }),
    ]);

    const payload = {
      exportedAt: new Date().toISOString(),
      platform: "ParallelLife",
      account: {
        id: user.id,
        name: user.name,
        email: user.email,
        locale: user.locale,
        theme: user.theme,
        createdAt: user.createdAt,
      },
      characters,
      universes,
      privateJournals: journals,
      recaps,
      publicShares,
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="parallellife-export-${user.id.slice(0, 8)}.json"`,
      },
    });
  } catch (err) {
    return handleRouteError(err, "GET /api/account/export");
  }
}
