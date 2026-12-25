import { z } from "zod";
import { prisma } from "@/lib/db";
import { isOwnedByActor, requireActor } from "@/lib/auth";
import { ok, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

const UpdateShareSchema = z.object({
  isPublished: z.boolean(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const share = await prisma.publicShare.findUnique({
      where: { publicSlug: slug },
      select: {
        id: true,
        publicSlug: true,
        title: true,
        subtitle: true,
        locale: true,
        category: true,
        sanitizedPayload: true,
        isPublished: true,
        isFeatured: true,
        moderationStatus: true,
        viewCount: true,
        publishedAt: true,
      },
    });

    if (!share || !share.isPublished || share.moderationStatus !== "VISIBLE") {
      throw new Error("NOT_FOUND");
    }

    await prisma.publicShare
      .update({ where: { id: share.id }, data: { viewCount: { increment: 1 } } })
      .catch(() => {});

    return ok({ share });
  } catch (err) {
    return handleRouteError(err, "GET /api/shares/[slug]");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const actor = await requireActor();
    const { slug } = await context.params;
    const body = UpdateShareSchema.parse(await request.json());

    const existing = await prisma.publicShare.findUnique({ where: { publicSlug: slug } });
    if (!existing) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(existing, actor)) throw new Error("FORBIDDEN");

    const updated = await prisma.publicShare.update({
      where: { id: existing.id },
      data: {
        isPublished: body.isPublished,
        unpublishedAt: body.isPublished ? null : new Date(),
      },
    });

    return ok({ share: updated });
  } catch (err) {
    return handleRouteError(err, "PATCH /api/shares/[slug]");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const actor = await requireActor();
    const { slug } = await context.params;

    const existing = await prisma.publicShare.findUnique({ where: { publicSlug: slug } });
    if (!existing) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(existing, actor)) throw new Error("FORBIDDEN");

    await prisma.publicShare.delete({ where: { id: existing.id } });
    return ok({ deleted: true });
  } catch (err) {
    return handleRouteError(err, "DELETE /api/shares/[slug]");
  }
}
