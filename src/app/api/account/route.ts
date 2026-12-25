import { z } from "zod";
import { prisma } from "@/lib/db";
import { destroyUserSession, requireUser } from "@/lib/auth";
import { deleteMediaBuffer } from "@/lib/storage";
import { ok, handleRouteError } from "@/lib/http";

const UpdateAccountSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  locale: z.enum(["en", "bn"]).optional(),
  theme: z.enum(["midnight", "memories"]).optional(),
  aiConsentGranted: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = UpdateAccountSchema.parse(await request.json());

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.locale !== undefined ? { locale: body.locale } : {}),
        ...(body.theme !== undefined ? { theme: body.theme } : {}),
        ...(body.aiConsentGranted !== undefined
          ? {
              aiConsentGranted: body.aiConsentGranted,
              aiConsentAt: body.aiConsentGranted ? new Date() : null,
            }
          : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        locale: true,
        theme: true,
        emailVerifiedAt: true,
        aiConsentGranted: true,
        aiConsentAt: true,
        createdAt: true,
      },
    });

    return ok({ user: updated });
  } catch (err) {
    return handleRouteError(err, "PATCH /api/account");
  }
}

export async function DELETE() {
  try {
    const user = await requireUser();

    // Clean up user uploaded media files before deleting user
    const media = await prisma.mediaAsset.findMany({
      where: { userId: user.id },
      select: { storageKey: true, storageProvider: true },
    });
    for (const item of media) {
      await deleteMediaBuffer(item.storageKey, item.storageProvider);
    }

    await prisma.user.delete({ where: { id: user.id } });
    await destroyUserSession();

    return ok({ deleted: true });
  } catch (err) {
    return handleRouteError(err, "DELETE /api/account");
  }
}
