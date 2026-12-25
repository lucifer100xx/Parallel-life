import { z } from "zod";
import { prisma } from "@/lib/db";
import { buildOwnerFilter, isOwnedByActor, requireActor } from "@/lib/auth";
import { RECAP_TEMPLATES } from "@/domain/recap/templates";
import { ok, handleRouteError } from "@/lib/http";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const CreateRecapSchema = z.object({
  universeId: z.string().min(1),
  templateSlug: z.string().min(2).max(100),
  headline: z.string().trim().min(2).max(160),
  quote: z.string().trim().min(2).max(320),
  archetypeTitle: z.string().trim().max(80).nullable().optional(),
  hideName: z.boolean().default(false),
  anonymousMode: z.boolean().default(false),
  hidePrivateDetails: z.boolean().default(true),
  locale: z.enum(["en", "bn"]).default("en"),
  themeStyle: z.string().max(60).default("cinematic_dark"),
  selectedMilestoneIds: z.array(z.string()).max(10).default([]),
  customColors: z.record(z.string(), z.string()).nullable().optional(),
  portraitAssetId: z.string().nullable().optional(),
  snapshotData: z.record(z.string(), z.unknown()).default({}),
});

export async function GET() {
  try {
    const actor = await requireActor();
    const [recaps, dbTemplates] = await Promise.all([
      prisma.recap.findMany({
        where: buildOwnerFilter(actor),
        orderBy: { updatedAt: "desc" },
        include: {
          universe: { select: { id: true, name: true, currentAge: true } },
          publicShares: {
            select: { id: true, publicSlug: true, isPublished: true, moderationStatus: true, viewCount: true },
          },
        },
      }),
      prisma.recapTemplate.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    return ok({
      recaps,
      templates: dbTemplates.length > 0 ? dbTemplates : RECAP_TEMPLATES,
    });
  } catch (err) {
    return handleRouteError(err, "GET /api/recaps");
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireActor();
    const body = CreateRecapSchema.parse(await request.json());

    const universe = await prisma.universe.findUnique({ where: { id: body.universeId } });
    if (!universe) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(universe, actor)) throw new Error("FORBIDDEN");

    const recap = await prisma.recap.create({
      data: {
        universeId: body.universeId,
        userId: actor.userId,
        guestSessionId: actor.guestSessionId,
        templateSlug: body.templateSlug,
        headline: body.headline,
        quote: body.quote,
        archetypeTitle: body.archetypeTitle ?? null,
        hideName: body.hideName,
        anonymousMode: body.anonymousMode,
        hidePrivateDetails: body.hidePrivateDetails,
        locale: body.locale,
        themeStyle: body.themeStyle,
        selectedMilestoneIds: body.selectedMilestoneIds,
        customColors: body.customColors ? (body.customColors as Prisma.InputJsonValue) : undefined,
        portraitAssetId: body.portraitAssetId ?? null,
        snapshotData: body.snapshotData as Prisma.InputJsonValue,
      },
    });

    return ok({ recap }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/recaps");
  }
}
