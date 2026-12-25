import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ok, handleRouteError } from "@/lib/http";

const UpdateJournalSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  content: z.string().trim().min(1).max(10000).optional(),
  entryDate: z.string().optional(),
  category: z
    .enum(["DAILY", "CHILDHOOD", "DECISION", "REFLECTION", "MILESTONE", "DREAM", "LESSON"])
    .optional(),
  tags: z.array(z.string().trim().max(30)).max(10).optional(),
  mood: z.string().trim().max(40).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = UpdateJournalSchema.parse(await request.json());

    const existing = await prisma.journal.findUnique({ where: { id } });
    if (!existing) throw new Error("NOT_FOUND");
    if (existing.userId !== user.id) throw new Error("FORBIDDEN");

    const updated = await prisma.journal.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.content !== undefined ? { content: body.content } : {}),
        ...(body.entryDate !== undefined ? { entryDate: new Date(body.entryDate) } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.tags !== undefined ? { tags: body.tags } : {}),
        ...(body.mood !== undefined ? { mood: body.mood } : {}),
      },
    });

    return ok({ journal: updated });
  } catch (err) {
    return handleRouteError(err, "PATCH /api/diary/[id]");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    const existing = await prisma.journal.findUnique({ where: { id } });
    if (!existing) throw new Error("NOT_FOUND");
    if (existing.userId !== user.id) throw new Error("FORBIDDEN");

    await prisma.journal.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (err) {
    return handleRouteError(err, "DELETE /api/diary/[id]");
  }
}
