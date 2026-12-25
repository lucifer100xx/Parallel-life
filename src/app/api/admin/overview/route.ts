import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ok, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();

    // Note: Private user diaries (journals) are intentionally NEVER queried by admin endpoints.
    const [
      userCount,
      guestCount,
      universeCount,
      activeUniverseCount,
      publicShareCount,
      openReportCount,
      eventCounts,
      events,
      reports,
      users,
      featureFlags,
      templates,
      aiSummary,
      auditLogs,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.guestSession.count({ where: { expiresAt: { gt: new Date() }, migratedToUserId: null } }),
      prisma.universe.count({ where: { isRealLife: false } }),
      prisma.universe.count({ where: { status: "ACTIVE", isRealLife: false } }),
      prisma.publicShare.count({ where: { isPublished: true } }),
      prisma.contentReport.count({ where: { status: "OPEN" } }),
      prisma.eventDefinition.groupBy({ by: ["chapter"], _count: { id: true } }),
      prisma.eventDefinition.findMany({
        orderBy: [{ chapter: "asc" }, { code: "asc" }],
        take: 100,
        select: {
          id: true,
          code: true,
          chapter: true,
          minAge: true,
          maxAge: true,
          category: true,
          titleEn: true,
          titleBn: true,
          status: true,
          currentVersion: true,
          updatedAt: true,
        },
      }),
      prisma.contentReport.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          publicShare: {
            select: { id: true, publicSlug: true, title: true, moderationStatus: true, isFeatured: true },
          },
        },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          locale: true,
          createdAt: true,
          _count: { select: { universes: true, publicShares: true } },
        },
      }),
      prisma.featureFlag.findMany({ orderBy: { key: "asc" } }),
      prisma.recapTemplate.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.aiUsage.aggregate({
        _count: { id: true },
        _sum: { promptTokens: true, completionTokens: true, estimatedCostUsd: true },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { actor: { select: { email: true, name: true } } },
      }),
    ]);

    return ok({
      metrics: {
        userCount,
        guestCount,
        universeCount,
        activeUniverseCount,
        publicShareCount,
        openReportCount,
        totalEvents: eventCounts.reduce((acc, row) => acc + row._count.id, 0),
        eventsByChapter: eventCounts,
        aiCalls: aiSummary._count.id,
        aiTokens: (aiSummary._sum.promptTokens ?? 0) + (aiSummary._sum.completionTokens ?? 0),
        aiEstimatedCostUsd: Number((aiSummary._sum.estimatedCostUsd ?? 0).toFixed(4)),
      },
      events,
      reports,
      users,
      featureFlags,
      templates,
      auditLogs,
    });
  } catch (err) {
    return handleRouteError(err, "GET /api/admin/overview");
  }
}
