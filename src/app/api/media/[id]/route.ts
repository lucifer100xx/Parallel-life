import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isOwnedByActor, requireActor } from "@/lib/auth";
import { deleteMediaBuffer, readMediaBuffer } from "@/lib/storage";
import { ok, fail, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(asset, actor)) throw new Error("FORBIDDEN");

    const buf = await readMediaBuffer(asset.storageKey, asset.storageProvider);
    if (!buf) {
      return fail("FILE_MISSING", "Media file could not be loaded.", 404);
    }

    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return handleRouteError(err, "GET /api/media/[id]");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(asset, actor)) throw new Error("FORBIDDEN");

    await deleteMediaBuffer(asset.storageKey, asset.storageProvider);
    await prisma.mediaAsset.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (err) {
    return handleRouteError(err, "DELETE /api/media/[id]");
  }
}
