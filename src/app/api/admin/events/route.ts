import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { StoryEventSchema } from "@/domain/events/schema";
import { ok, handleRouteError, getClientIp } from "@/lib/http";
import type { Prisma } from "@prisma/client";

const AdminEventUpsertSchema = z.object({
  event: StoryEventSchema,
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  changeNote: z.string().trim().max(240).optional(),
});

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = AdminEventUpsertSchema.parse(await request.json());
    const ev = body.event;

    const existing = await prisma.eventDefinition.findUnique({
      where: { code: ev.code },
    });

    const nextVersion = existing ? existing.currentVersion + 1 : 1;

    const saved = await prisma.$transaction(async (tx) => {
      const def = await tx.eventDefinition.upsert({
        where: { code: ev.code },
        update: {
          chapter: ev.chapter,
          minAge: ev.minAge,
          maxAge: ev.maxAge,
          periodStartYear: ev.periodStartYear,
          periodEndYear: ev.periodEndYear,
          category: ev.category,
          emotionalTone: ev.emotionalTone,
          illustrationKey: ev.illustrationKey,
          titleEn: ev.titleEn,
          titleBn: ev.titleBn,
          descriptionEn: ev.descriptionEn,
          descriptionBn: ev.descriptionBn,
          locationConstraints: ev.locationConstraints,
          eligibilityConditions: ev.eligibilityConditions,
          prerequisites: ev.prerequisites,
          tags: ev.tags,
          choices: ev.choices,
          uncertaintyModel: ev.uncertaintyModel ?? undefined,
          status: body.status,
          currentVersion: nextVersion,
        },
        create: {
          code: ev.code,
          chapter: ev.chapter,
          minAge: ev.minAge,
          maxAge: ev.maxAge,
          periodStartYear: ev.periodStartYear,
          periodEndYear: ev.periodEndYear,
          category: ev.category,
          emotionalTone: ev.emotionalTone,
          illustrationKey: ev.illustrationKey,
          titleEn: ev.titleEn,
          titleBn: ev.titleBn,
          descriptionEn: ev.descriptionEn,
          descriptionBn: ev.descriptionBn,
          locationConstraints: ev.locationConstraints,
          eligibilityConditions: ev.eligibilityConditions,
          prerequisites: ev.prerequisites,
          tags: ev.tags,
          choices: ev.choices,
          uncertaintyModel: ev.uncertaintyModel ?? undefined,
          status: body.status,
          currentVersion: 1,
        },
      });

      await tx.eventVersion.create({
        data: {
          eventDefinitionId: def.id,
          version: nextVersion,
          payload: ev as unknown as Prisma.InputJsonValue,
          changeNote: body.changeNote || "Updated via Admin Event Editor",
          createdById: admin.id,
        },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: existing ? "EVENT_UPDATED" : "EVENT_CREATED",
          targetType: "EventDefinition",
          targetId: def.id,
          metadata: { code: def.code, version: nextVersion, status: body.status },
          ipAddress: getClientIp(request),
        },
      });

      return def;
    });

    return ok({ event: saved }, existing ? 200 : 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/admin/events");
  }
}
