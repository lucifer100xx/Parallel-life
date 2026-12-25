import { z } from "zod";
import { prisma } from "@/lib/db";
import { buildOwnerFilter, createOrReuseGuestSession, getAuthContext, requireActor } from "@/lib/auth";
import { createCharacterWithUniverse } from "@/lib/simulation-service";
import { ok, handleRouteError, getClientIp } from "@/lib/http";

export const dynamic = "force-dynamic";

const CreateCharacterSchema = z.object({
  name: z.string().trim().min(1).max(80),
  isAnonymous: z.boolean().optional(),
  mode: z.enum(["REWRITE_PAST", "SIMULATE_FUTURE", "NEW_LIFE", "PARALLEL_UNIVERSE"]).default("NEW_LIFE"),
  presetKey: z.string().max(60).nullable().optional(),
  birthYear: z.number().int().min(1940).max(2026),
  startingAge: z.number().int().min(0).max(90),
  gender: z.string().max(40).nullable().optional(),
  country: z.string().max(80).default("Bangladesh"),
  division: z.string().max(60).nullable().optional(),
  district: z.string().max(60).nullable().optional(),
  settlementType: z.enum(["VILLAGE", "TOWN", "CITY"]).default("TOWN"),
  familyBackground: z.string().max(300).nullable().optional(),
  financialResources: z.enum(["modest", "moderate", "comfortable"]).default("moderate"),
  educationBackground: z.string().max(200).nullable().optional(),
  interests: z.array(z.string().max(100)).max(16).default([]),
  dreams: z.array(z.string().max(300)).max(10).default([]),
  familySupport: z.enum(["warm", "supportive", "practical", "mixed", "curious"]).default("supportive"),
  responsibilities: z.enum(["light", "balanced", "moderate", "high"]).default("balanced"),
  lifestylePreferences: z.record(z.string(), z.unknown()).optional(),
  realLifeBaseline: z.record(z.string(), z.unknown()).nullable().optional(),
  universeName: z.string().trim().min(1).max(80).optional(),
  timeHorizonYears: z.number().int().min(1).max(30).optional(),
  storyOutputLanguage: z.enum(["en", "bn", "banglish"]).optional(),
  upbringingText: z.string().max(300).optional(),
  childhoodDream: z.string().max(300).optional(),
  currentActivity: z.string().max(300).optional(),
  alternateDesire: z.string().max(400).optional(),
  inferredTags: z.array(z.string().max(40)).max(16).optional(),
});

export async function GET() {
  try {
    const actor = await requireActor();
    const characters = await prisma.characterProfile.findMany({
      where: buildOwnerFilter(actor),
      orderBy: { createdAt: "desc" },
      include: {
        universes: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            name: true,
            color: true,
            isOriginal: true,
            isRealLife: true,
            currentAge: true,
            currentChapter: true,
            status: true,
          },
        },
      },
    });
    return ok({ characters });
  } catch (err) {
    return handleRouteError(err, "GET /api/characters");
  }
}

export async function POST(request: Request) {
  try {
    const body = CreateCharacterSchema.parse(await request.json());

    // Seamless guest onboarding: if visitor has no session yet, auto-create a guest session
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

    const created = await createCharacterWithUniverse(body, actor);
    return ok(created, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/characters");
  }
}
