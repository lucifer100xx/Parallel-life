import { z } from "zod";
import { prisma } from "@/lib/db";
import { buildOwnerFilter, isOwnedByActor, requireActor } from "@/lib/auth";
import { generatePublicSlug } from "@/lib/crypto";
import { sanitizeRecapForPublicShare } from "@/domain/recap/templates";
import { ok, fail, handleRouteError } from "@/lib/http";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const PublishShareSchema = z.object({
  recapId: z.string().min(1),
  category: z.string().trim().min(2).max(40).default("alternate_life"),
  confirmedPublicConsent: z.literal(true, {
    errorMap: () => ({ message: "Explicit public publishing confirmation is required." }),
  }),
});

export async function GET() {
  try {
    const actor = await requireActor();
    const shares = await prisma.publicShare.findMany({
      where: buildOwnerFilter(actor),
      orderBy: { createdAt: "desc" },
      include: {
        recap: { select: { id: true, templateSlug: true, universeId: true } },
      },
    });
    return ok({ shares });
  } catch (err) {
    return handleRouteError(err, "GET /api/shares");
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireActor();
    const body = PublishShareSchema.parse(await request.json());

    const recap = await prisma.recap.findUnique({
      where: { id: body.recapId },
      include: {
        universe: {
          include: {
            character: true,
            timelineNodes: { orderBy: { sequenceIndex: "asc" } },
            milestones: { orderBy: { age: "asc" } },
          },
        },
      },
    });
    if (!recap) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(recap, actor)) throw new Error("FORBIDDEN");

    const locale: "en" | "bn" = recap.locale === "bn" ? "bn" : "en";
    const u = recap.universe;
    const origin = [u.character.district, u.character.division, u.character.country]
      .filter(Boolean)
      .join(", ");

    const selectedIds = Array.isArray(recap.selectedMilestoneIds)
      ? (recap.selectedMilestoneIds as string[])
      : [];
    const milestonesPool =
      selectedIds.length > 0
        ? u.milestones.filter((m) => selectedIds.includes(m.id))
        : u.milestones;

    const sanitizedPayload = sanitizeRecapForPublicShare({
      characterName: u.character.name,
      hideName: recap.hideName,
      anonymousMode: recap.anonymousMode,
      hidePrivateDetails: recap.hidePrivateDetails,
      universeName: u.name,
      origin: origin || "Bangladesh",
      currentAge: u.currentAge,
      currentLocation: u.currentLocation,
      chaptersCompleted: new Set(u.timelineNodes.map((n) => n.chapter)).size,
      decisionsCount: Math.max(0, u.timelineNodes.length - 1),
      archetypeTitle: recap.archetypeTitle,
      headline: recap.headline,
      quote: recap.quote,
      templateSlug: recap.templateSlug,
      locale,
      milestones: milestonesPool.map((m) => ({
        age: m.age,
        title: locale === "bn" ? m.titleBn : m.titleEn,
        summary: locale === "bn" ? m.summaryBn : m.summaryEn,
      })),
      turningPoints: u.timelineNodes
        .filter((n) => n.isTurningPoint && n.sequenceIndex > 0)
        .map((n) => ({
          age: n.age,
          eventTitle: locale === "bn" ? n.eventTitleBn : n.eventTitleEn,
          choiceLabel:
            (locale === "bn" ? n.choiceLabelBn : n.choiceLabelEn) || "",
        })),
      reflection:
        typeof (recap.snapshotData as Record<string, unknown>)?.reflection === "string"
          ? String((recap.snapshotData as Record<string, unknown>).reflection)
          : recap.quote,
    });

    const publicSlug = generatePublicSlug(12);
    const share = await prisma.publicShare.create({
      data: {
        publicSlug,
        recapId: recap.id,
        userId: actor.userId,
        guestSessionId: actor.guestSessionId,
        title: recap.headline,
        subtitle: recap.archetypeTitle ?? u.name,
        locale,
        category: body.category,
        sanitizedPayload: sanitizedPayload as unknown as Prisma.InputJsonValue,
        isPublished: true,
        moderationStatus: "VISIBLE",
      },
    });

    if (!share) {
      return fail("CREATE_FAILED", "Could not publish recap.", 500);
    }

    return ok({ share }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/shares");
  }
}
