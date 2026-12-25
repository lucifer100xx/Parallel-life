import { prisma } from "@/lib/db";
import { buildOwnerFilter, requireActor } from "@/lib/auth";
import { storeMediaBuffer, validateImageUpload } from "@/lib/storage";
import { ok, fail, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const actor = await requireActor();
    const assets = await prisma.mediaAsset.findMany({
      where: buildOwnerFilter(actor),
      orderBy: { createdAt: "desc" },
    });
    return ok({ assets });
  } catch (err) {
    return handleRouteError(err, "GET /api/media");
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireActor();
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return fail("MISSING_FILE", "Please attach an image file.", 400);
    }

    const altText = String(formData.get("altText") || "Uploaded memory photograph").slice(0, 200);
    const museumSection = formData.get("museumSection")
      ? String(formData.get("museumSection")).slice(0, 60)
      : "childhood_album";
    const universeId = formData.get("universeId") ? String(formData.get("universeId")) : null;
    const journalId = formData.get("journalId") ? String(formData.get("journalId")) : null;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const check = validateImageUpload(buffer, file.type);
    if (!check.valid || !check.detectedMime) {
      return fail("INVALID_UPLOAD", check.error || "Invalid image file.", 400);
    }

    const stored = await storeMediaBuffer(buffer, check.detectedMime);

    const asset = await prisma.mediaAsset.create({
      data: {
        userId: actor.userId,
        guestSessionId: actor.guestSessionId,
        universeId,
        journalId,
        storageKey: stored.storageKey,
        storageProvider: stored.provider,
        mimeType: check.detectedMime,
        sizeBytes: buffer.length,
        originalFilename: file.name.slice(0, 140),
        altText,
        sourceType: "USER_UPLOAD",
        museumSection,
      },
    });

    return ok({ asset }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/media");
  }
}
