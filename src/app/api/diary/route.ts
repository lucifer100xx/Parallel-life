import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ok, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

const CreateJournalSchema = z.object({
  title: z.string().trim().min(1).max(160),
  content: z.string().trim().min(1).max(10000),
  entryDate: z.string().optional(),
  category: z
    .enum(["DAILY", "CHILDHOOD", "DECISION", "REFLECTION", "MILESTONE", "DREAM", "LESSON"])
    .default("DAILY"),
  tags: z.array(z.string().trim().max(30)).max(10).default([]),
  mood: z.string().trim().max(40).optional(),
  characterId: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const category = searchParams.get("category");

    const journals = await prisma.journal.findMany({
      where: {
        userId: user.id,
        ...(category && category !== "ALL" ? { category: category as never } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { content: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { entryDate: "desc" },
      include: {
        mediaAssets: { select: { id: true, altText: true, mimeType: true } },
      },
    });

    return ok({ journals });
  } catch (err) {
    return handleRouteError(err, "GET /api/diary");
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = CreateJournalSchema.parse(await request.json());

    const entry = await prisma.journal.create({
      data: {
        userId: user.id,
        characterId: body.characterId || null,
        title: body.title,
        content: body.content,
        entryDate: body.entryDate ? new Date(body.entryDate) : new Date(),
        category: body.category,
        tags: body.tags,
        mood: body.mood ?? null,
        isPrivate: true,
      },
    });

    return ok({ journal: entry }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/diary");
  }
}
