import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ok, handleRouteError, getClientIp } from "@/lib/http";

const AdminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("moderate_share"),
    publicShareId: z.string().min(1),
    moderationStatus: z.enum(["VISIBLE", "HIDDEN", "REMOVED"]),
    isFeatured: z.boolean().optional(),
    reportId: z.string().optional(),
    resolutionNote: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal("user_status"),
    userId: z.string().min(1),
    status: z.enum(["ACTIVE", "SUSPENDED"]),
  }),
  z.object({
    action: z.literal("toggle_flag"),
    key: z.string().min(1),
    enabled: z.boolean(),
  }),
  z.object({
    action: z.literal("toggle_template"),
    templateId: z.string().min(1),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("event_status"),
    eventId: z.string().min(1),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  }),
  z.object({
    action: z.literal("update_translation"),
    eventId: z.string().min(1),
    titleEn: z.string().min(3).max(180),
    titleBn: z.string().min(3).max(220),
    descriptionEn: z.string().min(15).max(1200).optional(),
    descriptionBn: z.string().min(15).max(1400).optional(),
  }),
]);

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = AdminActionSchema.parse(await request.json());
    const ip = getClientIp(request);

    if (body.action === "moderate_share") {
      const updated = await prisma.publicShare.update({
        where: { id: body.publicShareId },
        data: {
          moderationStatus: body.moderationStatus,
          ...(body.isFeatured !== undefined ? { isFeatured: body.isFeatured } : {}),
        },
      });
      if (body.reportId) {
        await prisma.contentReport.update({
          where: { id: body.reportId },
          data: {
            status: body.moderationStatus === "VISIBLE" ? "DISMISSED" : "ACTIONED",
            resolvedById: admin.id,
            resolvedAt: new Date(),
            resolutionNote: body.resolutionNote ?? null,
          },
        });
      }
      await prisma.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: "MODERATE_PUBLIC_SHARE",
          targetType: "PublicShare",
          targetId: body.publicShareId,
          metadata: { moderationStatus: body.moderationStatus, isFeatured: body.isFeatured },
          ipAddress: ip,
        },
      });
      return ok({ share: updated });
    }

    if (body.action === "user_status") {
      if (body.userId === admin.id) {
        throw new Error("FORBIDDEN");
      }
      const updated = await prisma.user.update({
        where: { id: body.userId },
        data: { status: body.status },
        select: { id: true, email: true, status: true },
      });
      if (body.status === "SUSPENDED") {
        await prisma.session.deleteMany({ where: { userId: body.userId } });
      }
      await prisma.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: "UPDATE_USER_STATUS",
          targetType: "User",
          targetId: body.userId,
          metadata: { status: body.status },
          ipAddress: ip,
        },
      });
      return ok({ user: updated });
    }

    if (body.action === "toggle_flag") {
      const updated = await prisma.featureFlag.update({
        where: { key: body.key },
        data: { enabled: body.enabled, updatedById: admin.id },
      });
      await prisma.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: "TOGGLE_FEATURE_FLAG",
          targetType: "FeatureFlag",
          targetId: updated.id,
          metadata: { key: body.key, enabled: body.enabled },
          ipAddress: ip,
        },
      });
      return ok({ flag: updated });
    }

    if (body.action === "toggle_template") {
      const updated = await prisma.recapTemplate.update({
        where: { id: body.templateId },
        data: { isActive: body.isActive },
      });
      await prisma.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: "TOGGLE_TEMPLATE",
          targetType: "RecapTemplate",
          targetId: updated.id,
          metadata: { slug: updated.slug, isActive: body.isActive },
          ipAddress: ip,
        },
      });
      return ok({ template: updated });
    }

    if (body.action === "event_status") {
      const updated = await prisma.eventDefinition.update({
        where: { id: body.eventId },
        data: { status: body.status },
      });
      await prisma.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: "UPDATE_EVENT_STATUS",
          targetType: "EventDefinition",
          targetId: updated.id,
          metadata: { code: updated.code, status: body.status },
          ipAddress: ip,
        },
      });
      return ok({ event: updated });
    }

    const updated = await prisma.eventDefinition.update({
      where: { id: body.eventId },
      data: {
        titleEn: body.titleEn,
        titleBn: body.titleBn,
        ...(body.descriptionEn ? { descriptionEn: body.descriptionEn } : {}),
        ...(body.descriptionBn ? { descriptionBn: body.descriptionBn } : {}),
      },
    });
    await prisma.auditLog.create({
      data: {
        actorUserId: admin.id,
        action: "UPDATE_EVENT_TRANSLATION",
        targetType: "EventDefinition",
        targetId: updated.id,
        metadata: { code: updated.code },
        ipAddress: ip,
      },
    });
    return ok({ event: updated });
  } catch (err) {
    return handleRouteError(err, "POST /api/admin/moderation");
  }
}
