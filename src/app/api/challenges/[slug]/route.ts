import { z } from "zod";
import { prisma } from "@/lib/db";
import { createOrReuseGuestSession, getAuthContext } from "@/lib/auth";
import { createCharacterWithUniverse } from "@/lib/simulation-service";
import { ok, handleRouteError, getClientIp } from "@/lib/http";

export const dynamic = "force-dynamic";

const JoinChallengeSchema = z.object({
  participantName: z.string().trim().min(1).max(60),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const challenge = await prisma.challenge.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        titleEn: true,
        titleBn: true,
        descriptionEn: true,
        descriptionBn: true,
        anonymizedProfile: true,
        startingAge: true,
        startingChapter: true,
        mode: true,
        participantCount: true,
        createdAt: true,
        participations: {
          orderBy: { createdAt: "desc" },
          take: 15,
          select: {
            id: true,
            participantLabel: true,
            summaryPayload: true,
            createdAt: true,
          },
        },
      },
    });
    if (!challenge) throw new Error("NOT_FOUND");
    return ok({ challenge });
  } catch (err) {
    return handleRouteError(err, "GET /api/challenges/[slug]");
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = JoinChallengeSchema.parse(await request.json());

    const challenge = await prisma.challenge.findUnique({ where: { slug } });
    if (!challenge || !challenge.isActive) throw new Error("NOT_FOUND");

    const ctx = await getAuthContext();
    let actor: { userId: string | null; guestSessionId: string | null };
    if (ctx.user) {
      actor = { userId: ctx.user.id, guestSessionId: null };
    } else if (ctx.guestSession) {
      actor = { userId: null, guestSessionId: ctx.guestSession.id };
    } else {
      const guest = await createOrReuseGuestSession(getClientIp(request));
      actor = { userId: null, guestSessionId: guest.id };
    }

    const prof = challenge.anonymizedProfile as {
      birthYear?: number;
      startingAge?: number;
      country?: string;
      division?: string | null;
      district?: string | null;
      settlementType?: "VILLAGE" | "TOWN" | "CITY";
      financialResources?: string;
      familySupport?: string;
      responsibilities?: string;
      interests?: string[];
      dreams?: string[];
    };

    const created = await createCharacterWithUniverse(
      {
        name: body.participantName,
        mode: challenge.mode,
        birthYear: prof.birthYear ?? 2000,
        startingAge: prof.startingAge ?? challenge.startingAge,
        country: prof.country ?? "Bangladesh",
        division: prof.division ?? "Dhaka",
        district: prof.district ?? "Dhaka",
        settlementType: prof.settlementType ?? "TOWN",
        financialResources: prof.financialResources ?? "moderate",
        familySupport: prof.familySupport ?? "supportive",
        responsibilities: prof.responsibilities ?? "balanced",
        interests: Array.isArray(prof.interests) ? prof.interests : [],
        dreams: Array.isArray(prof.dreams) ? prof.dreams : [],
        universeName: `Challenge: ${challenge.titleEn.slice(0, 48)}`,
        seed: challenge.startingUniverseSeed,
      },
      actor
    );

    await prisma.$transaction([
      prisma.challengeParticipation.create({
        data: {
          challengeId: challenge.id,
          universeId: created.universe.id,
          participantLabel: body.participantName.slice(0, 50),
          summaryPayload: {
            startingAge: created.universe.currentAge,
            location: created.universe.currentLocation,
          },
        },
      }),
      prisma.challenge.update({
        where: { id: challenge.id },
        data: { participantCount: { increment: 1 } },
      }),
    ]);

    return ok({ universe: created.universe, character: created.character }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/challenges/[slug]");
  }
}
