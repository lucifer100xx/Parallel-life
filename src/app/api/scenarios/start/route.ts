import { z } from "zod";
import { createOrReuseGuestSession, getAuthContext } from "@/lib/auth";
import { createCharacterWithUniverse } from "@/lib/simulation-service";
import { JOURNEY_LENGTHS, TRENDING_SCENARIOS, type JourneyLengthKey } from "@/domain/scenarios/catalog";
import { DEFAULT_ANIME_CHARACTER } from "@/domain/character/appearance";
import { ok, fail, handleRouteError, getClientIp } from "@/lib/http";

const StartScenarioSchema = z.object({
  scenarioId: z.string().min(1).max(80),
  journeyLength: z.enum(["quick", "full", "deep"]).default("full"),
  name: z.string().trim().max(80).optional(),
  storyOutputLanguage: z.enum(["en", "bn", "banglish"]).default("en"),
});

export async function POST(request: Request) {
  try {
    const body = StartScenarioSchema.parse(await request.json());
    const preset = TRENDING_SCENARIOS.find((s) => s.id === body.scenarioId);
    if (!preset) {
      return fail("NOT_FOUND", "Selected scenario preset was not found.", 404);
    }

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

    const lengthMeta = JOURNEY_LENGTHS[body.journeyLength as JourneyLengthKey] || JOURNEY_LENGTHS.full;
    const birthYear = Math.max(1960, new Date().getFullYear() - preset.defaultAge);

    const created = await createCharacterWithUniverse(
      {
        name: body.name || "Ayan",
        isAnonymous: false,
        mode: preset.mode,
        presetKey: preset.id,
        birthYear,
        startingAge: preset.defaultAge,
        country: "Bangladesh",
        division: preset.division,
        district: preset.district,
        settlementType: preset.settlementType,
        financialResources: "moderate",
        familySupport: "warm",
        responsibilities: "balanced",
        interests: preset.tags,
        dreams: [preset.dream],
        universeName: preset.titleEn.replace(/^What if I /i, "If I ").slice(0, 72),
        storyOutputLanguage: body.storyOutputLanguage,
        upbringingText: `${preset.district} (${preset.settlementType.toLowerCase()})`,
        childhoodDream: preset.dream,
        alternateDesire: preset.alternateDesire,
        inferredTags: preset.tags,
        lifestylePreferences: {
          journeyLength: body.journeyLength,
          targetBeats: lengthMeta.beats,
          animeCharacter: DEFAULT_ANIME_CHARACTER,
        },
        realLifeBaseline:
          preset.mode === "REWRITE_PAST"
            ? {
                scenarioId: preset.id,
                alternateDesire: preset.alternateDesire,
              }
            : null,
      },
      actor
    );

    return ok(created, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/scenarios/start");
  }
}
