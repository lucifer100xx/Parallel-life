import { z } from "zod";
import { prisma } from "@/lib/db";
import { isOwnedByActor, requireActor } from "@/lib/auth";
import { generatePublicSlug } from "@/lib/crypto";
import { ok, handleRouteError } from "@/lib/http";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const CreateChallengeSchema = z.object({
  universeId: z.string().min(1),
  titleEn: z.string().trim().min(3).max(120),
  titleBn: z.string().trim().min(3).max(150),
  descriptionEn: z.string().trim().min(5).max(400),
  descriptionBn: z.string().trim().min(5).max(500),
});

export async function GET() {
  try {
    const challenges = await prisma.challenge.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        slug: true,
        titleEn: true,
        titleBn: true,
        descriptionEn: true,
        descriptionBn: true,
        startingAge: true,
        startingChapter: true,
        mode: true,
        participantCount: true,
        createdAt: true,
      },
    });
    return ok({ challenges });
  } catch (err) {
    return handleRouteError(err, "GET /api/challenges");
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireActor();
    const body = CreateChallengeSchema.parse(await request.json());

    const universe = await prisma.universe.findUnique({
      where: { id: body.universeId },
      include: { character: true },
    });
    if (!universe) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(universe, actor)) throw new Error("FORBIDDEN");

    // Strictly anonymize creator's starting profile — never leak real name or private details
    const anonymizedProfile = {
      birthYear: universe.character.birthYear,
      startingAge: universe.character.startingAge,
      country: universe.character.country,
      division: universe.character.division,
      district: universe.character.district,
      settlementType: universe.character.settlementType,
      financialResources: universe.character.financialResources,
      familySupport: universe.character.familySupport,
      responsibilities: universe.character.responsibilities,
      interests: universe.character.interests,
      dreams: universe.character.dreams,
    };

    const challenge = await prisma.challenge.create({
      data: {
        slug: generatePublicSlug(10),
        creatorUserId: actor.userId,
        creatorGuestId: actor.guestSessionId,
        titleEn: body.titleEn,
        titleBn: body.titleBn,
        descriptionEn: body.descriptionEn,
        descriptionBn: body.descriptionBn,
        anonymizedProfile: anonymizedProfile as unknown as Prisma.InputJsonValue,
        startingUniverseSeed: universe.seed,
        startingAge: universe.character.startingAge,
        startingChapter: universe.currentChapter,
        mode: universe.character.mode,
      },
    });

    return ok({ challenge }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/challenges");
  }
}
