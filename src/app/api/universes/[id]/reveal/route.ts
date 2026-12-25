import { getAuthContext, requireActor } from "@/lib/auth";
import { getOwnedUniverseWithDetails, lifeStateRowToSnapshot } from "@/lib/simulation-service";
import { computeArchetype, generateSecondChanceActions } from "@/domain/simulation/engine";
import { LIFE_ARCHETYPES } from "@/domain/simulation/types";
import { generateOptionalAiNarrative } from "@/lib/ai";
import { extractStoryMeta } from "@/lib/story-director";
import { ok, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor();
    const authCtx = await getAuthContext();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const locale: "en" | "bn" = searchParams.get("locale") === "bn" ? "bn" : "en";

    const universe = await getOwnedUniverseWithDetails(id, actor);
    if (!universe.lifeState) throw new Error("NOT_FOUND");

    const state = lifeStateRowToSnapshot(universe.lifeState);
    const turningPoints = universe.timelineNodes.filter((n) => n.isTurningPoint && n.sequenceIndex > 0);
    const computedArch =
      LIFE_ARCHETYPES.find((a) => a.key === universe.archetypeKey) ??
      computeArchetype(state, turningPoints.length);

    const chaptersCompleted = new Set(universe.timelineNodes.map((n) => n.chapter)).size;
    const origin = [universe.character.district, universe.character.division, universe.character.country]
      .filter(Boolean)
      .join(", ");

    const highlights = turningPoints.slice(0, 4).map((t) =>
      locale === "bn" ? t.eventTitleBn : t.eventTitleEn
    );

    const hasConsent = Boolean(authCtx.user?.aiConsentGranted);
    const [quoteRes, letterRes, reflectionRes] = await Promise.all([
      generateOptionalAiNarrative({
        feature: "recap_quote",
        locale,
        characterName: universe.character.name,
        universeName: universe.name,
        archetype: locale === "bn" ? computedArch.titleBn : computedArch.titleEn,
        origin,
        currentAge: universe.currentAge,
        currentLocation: universe.currentLocation,
        highlights,
        actor,
        hasExplicitConsent: hasConsent,
      }),
      generateOptionalAiNarrative({
        feature: "future_letter",
        locale,
        characterName: universe.character.name,
        universeName: universe.name,
        archetype: locale === "bn" ? computedArch.titleBn : computedArch.titleEn,
        origin,
        currentAge: universe.currentAge,
        currentLocation: universe.currentLocation,
        highlights,
        actor,
        hasExplicitConsent: hasConsent,
      }),
      generateOptionalAiNarrative({
        feature: "narrative_summary",
        locale,
        characterName: universe.character.name,
        universeName: universe.name,
        archetype: locale === "bn" ? computedArch.titleBn : computedArch.titleEn,
        origin,
        currentAge: universe.currentAge,
        currentLocation: universe.currentLocation,
        highlights,
        actor,
        hasExplicitConsent: hasConsent,
      }),
    ]);

    const secondChanceActions = generateSecondChanceActions(turningPoints, locale);
    const storyMeta = extractStoryMeta(universe.lifeState.customAttributes, universe.character);

    return ok({
      reveal: {
        universeId: universe.id,
        universeName: universe.name,
        color: universe.color,
        characterName: universe.character.name,
        settlementType: universe.character.settlementType,
        upbringingText: storyMeta.upbringingText,
        childhoodDream: storyMeta.childhoodDream,
        alternateDesire: storyMeta.alternateDesire,
        inferredTags: storyMeta.inferredTags,
        storyOutputLanguage: storyMeta.storyOutputLanguage,
        origin,
        currentAge: universe.currentAge,
        currentYear: universe.currentYear,
        currentChapter: universe.currentChapter,
        currentLocation: universe.currentLocation,
        chaptersCompleted,
        decisionsCount: Math.max(0, universe.timelineNodes.length - 1),
        archetype: universe.hideArchetype
          ? null
          : {
              key: computedArch.key,
              titleEn: universe.customArchetypeTitle || computedArch.titleEn,
              titleBn: universe.customArchetypeTitle || computedArch.titleBn,
              taglineEn: computedArch.taglineEn,
              taglineBn: computedArch.taglineBn,
            },
        attributes: state.attributes,
        monthlyIncomeBdt: state.monthlyIncomeBdt,
        savingsBdt: state.savingsBdt,
        skills: state.skills,
        turningPoints,
        milestones: universe.milestones,
        relationships: universe.relationships,
        quote: quoteRes.text,
        futureLetter: letterRes.text,
        reflection: reflectionRes.text,
        secondChanceActions,
        usedAi: quoteRes.usedAi || letterRes.usedAi,
      },
    });
  } catch (err) {
    return handleRouteError(err, "GET /api/universes/[id]/reveal");
  }
}
