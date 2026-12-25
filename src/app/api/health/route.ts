import { prisma } from "@/lib/db";
import { ok, fail } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const [eventCount, templateCount] = await Promise.all([
      prisma.eventDefinition.count({ where: { status: "PUBLISHED" } }),
      prisma.recapTemplate.count({ where: { isActive: true } }),
    ]);
    return ok({
      status: "healthy",
      database: "connected",
      dbLatencyMs: Date.now() - started,
      publishedEvents: eventCount,
      activeTemplates: templateCount,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return fail(
      "UNHEALTHY",
      err instanceof Error ? err.message : "Database unreachable",
      503
    );
  }
}
