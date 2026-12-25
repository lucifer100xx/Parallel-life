import { prisma } from "@/lib/db";
import { ok, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const category = searchParams.get("category");
    const featured = searchParams.get("featured") === "true";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const pageSize = Math.min(24, Math.max(1, Number(searchParams.get("limit") || 12)));

    const where = {
      isPublished: true,
      moderationStatus: "VISIBLE" as const,
      ...(featured ? { isFeatured: true } : {}),
      ...(category && category !== "all" ? { category } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" as const } },
              { subtitle: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.publicShare.findMany({
        where,
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          publicSlug: true,
          title: true,
          subtitle: true,
          locale: true,
          category: true,
          sanitizedPayload: true,
          isFeatured: true,
          viewCount: true,
          publishedAt: true,
        },
      }),
      prisma.publicShare.count({ where }),
    ]);

    return ok({
      items,
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    return handleRouteError(err, "GET /api/explore");
  }
}
