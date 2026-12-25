import { prisma } from "@/lib/db";
import { GUEST_MAX_UNIVERSES, isOwnedByActor } from "@/lib/auth";
import { generateOpaqueToken } from "@/lib/crypto";
import { ALL_STORY_EVENTS } from "@/domain/events";
import { StoryEventSchema, type StoryEvent } from "@/domain/events/schema";
import {
  applyChoiceToState,
  computeArchetype,
  createInitialLifeState,
  getChapterForAge,
  selectNextEvent,
} from "@/domain/simulation/engine";
import type {
  CharacterContext,
  LifeAttributes,
  PendingEffectRecord,
  SimulationStateSnapshot,
} from "@/domain/simulation/types";
import { buildAgeSchedule } from "@/lib/story-director";
import type { Prisma } from "@prisma/client";

export interface ActorIdentity {
  userId: string | null;
  guestSessionId: string | null;
}

export async function loadPublishedEvents(): Promise<StoryEvent[]> {
  const dbEvents = await prisma.eventDefinition.findMany({
    where: { status: "PUBLISHED" },
  });
  if (dbEvents.length === 0) {
    return ALL_STORY_EVENTS;
  }
  const parsed: StoryEvent[] = [];
  for (const row of dbEvents) {
    const res = StoryEventSchema.safeParse({
      code: row.code,
      chapter: row.chapter,
      minAge: row.minAge,
      maxAge: row.maxAge,
      periodStartYear: row.periodStartYear,
      periodEndYear: row.periodEndYear,
      category: row.category,
      emotionalTone: row.emotionalTone,
      illustrationKey: row.illustrationKey,
      titleEn: row.titleEn,
      titleBn: row.titleBn,
      descriptionEn: row.descriptionEn,
      descriptionBn: row.descriptionBn,
      locationConstraints: row.locationConstraints ?? {},
      eligibilityConditions: row.eligibilityConditions ?? {},
      prerequisites: Array.isArray(row.prerequisites) ? row.prerequisites : [],
      tags: Array.isArray(row.tags) ? row.tags : [],
      choices: row.choices,
      uncertaintyModel: row.uncertaintyModel ?? undefined,
    });
    if (res.success) parsed.push(res.data);
  }
  return parsed.length > 0 ? parsed : ALL_STORY_EVENTS;
}

export function lifeStateRowToSnapshot(row: {
  educationExperience: number;
  technicalExperience: number;
  creativeDevelopment: number;
  careerExperience: number;
  financialResources: number;
  availableTime: number;
  socialConnections: number;
  familyResponsibilities: number;
  personalFreedom: number;
  personalSatisfaction: number;
  monthlyIncomeBdt: number;
  monthlyExpenseBdt: number;
  savingsBdt: number;
  skills: Prisma.JsonValue;
  flags: Prisma.JsonValue;
  completedEventIds: Prisma.JsonValue;
  chosenEventChoices: Prisma.JsonValue;
}): SimulationStateSnapshot {
  return {
    attributes: {
      educationExperience: row.educationExperience,
      technicalExperience: row.technicalExperience,
      creativeDevelopment: row.creativeDevelopment,
      careerExperience: row.careerExperience,
      financialResources: row.financialResources,
      availableTime: row.availableTime,
      socialConnections: row.socialConnections,
      familyResponsibilities: row.familyResponsibilities,
      personalFreedom: row.personalFreedom,
      personalSatisfaction: row.personalSatisfaction,
    },
    monthlyIncomeBdt: row.monthlyIncomeBdt,
    monthlyExpenseBdt: row.monthlyExpenseBdt,
    savingsBdt: row.savingsBdt,
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    flags:
      row.flags && typeof row.flags === "object" && !Array.isArray(row.flags)
        ? (row.flags as Record<string, boolean | string | number>)
        : {},
    completedEventIds: Array.isArray(row.completedEventIds)
      ? (row.completedEventIds as string[])
      : [],
    chosenEventChoices:
      row.chosenEventChoices &&
      typeof row.chosenEventChoices === "object" &&
      !Array.isArray(row.chosenEventChoices)
        ? (row.chosenEventChoices as Record<string, string>)
        : {},
  };
}

export function characterRowToContext(ch: {
  name: string;
  birthYear: number;
  startingAge: number;
  mode: "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE" | "PARALLEL_UNIVERSE";
  settlementType: "VILLAGE" | "TOWN" | "CITY";
  division: string | null;
  district: string | null;
  country: string;
  financialResources: string;
  familySupport: string;
  responsibilities: string;
  interests: Prisma.JsonValue;
  dreams: Prisma.JsonValue;
}): CharacterContext {
  return {
    name: ch.name,
    birthYear: ch.birthYear,
    startingAge: ch.startingAge,
    mode: ch.mode,
    settlementType: ch.settlementType,
    division: ch.division,
    district: ch.district,
    country: ch.country,
    financialResources: ch.financialResources,
    familySupport: ch.familySupport,
    responsibilities: ch.responsibilities,
    interests: Array.isArray(ch.interests) ? (ch.interests as string[]) : [],
    dreams: Array.isArray(ch.dreams) ? (ch.dreams as string[]) : [],
  };
}

export async function createCharacterWithUniverse(
  input: {
    name: string;
    isAnonymous?: boolean;
    mode: "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE" | "PARALLEL_UNIVERSE";
    presetKey?: string | null;
    birthYear: number;
    startingAge: number;
    gender?: string | null;
    country?: string;
    division?: string | null;
    district?: string | null;
    settlementType: "VILLAGE" | "TOWN" | "CITY";
    familyBackground?: string | null;
    financialResources: string;
    educationBackground?: string | null;
    interests: string[];
    dreams: string[];
    familySupport: string;
    responsibilities: string;
    lifestylePreferences?: Record<string, unknown>;
    realLifeBaseline?: Record<string, unknown> | null;
    universeName?: string;
    seed?: string;
    timeHorizonYears?: number;
    storyOutputLanguage?: "en" | "bn" | "banglish";
    upbringingText?: string;
    childhoodDream?: string;
    currentActivity?: string;
    alternateDesire?: string;
    inferredTags?: string[];
  },
  actor: ActorIdentity
) {
  if (!actor.userId && actor.guestSessionId) {
    const existingCount = await prisma.universe.count({
      where: { guestSessionId: actor.guestSessionId, isRealLife: false },
    });
    if (existingCount >= GUEST_MAX_UNIVERSES) {
      throw new Error("GUEST_LIMIT_REACHED");
    }
  }

  const locationParts = Array.from(
    new Set([input.district, input.division, input.country || "Bangladesh"].filter(Boolean))
  );
  const initialLocation =
    !input.district && !input.division && input.settlementType === "VILLAGE"
      ? "A Bangladeshi Village"
      : locationParts.length > 0
      ? locationParts.join(", ")
      : "Dhaka, Bangladesh";
  const currentYear = input.birthYear + input.startingAge;
  const currentChapter = getChapterForAge(input.startingAge);
  const seed = input.seed || generateOpaqueToken(10);

  const ctx: CharacterContext = {
    name: input.name,
    birthYear: input.birthYear,
    startingAge: input.startingAge,
    mode: input.mode,
    settlementType: input.settlementType,
    division: input.division ?? null,
    district: input.district ?? null,
    country: input.country || "Bangladesh",
    financialResources: input.financialResources,
    familySupport: input.familySupport,
    responsibilities: input.responsibilities,
    interests: input.interests,
    dreams: input.dreams,
  };

  const initialState = createInitialLifeState(ctx);
  const archetype = computeArchetype(initialState, 0);

  return prisma.$transaction(async (tx) => {
    const character = await tx.characterProfile.create({
      data: {
        userId: actor.userId,
        guestSessionId: actor.guestSessionId,
        name: input.isAnonymous ? "Anonymous Traveler" : input.name,
        isAnonymous: Boolean(input.isAnonymous),
        mode: input.mode,
        presetKey: input.presetKey ?? null,
        birthYear: input.birthYear,
        startingAge: input.startingAge,
        gender: input.gender ?? null,
        country: input.country || "Bangladesh",
        division: input.division ?? null,
        district: input.district ?? null,
        settlementType: input.settlementType,
        familyBackground: input.familyBackground ?? null,
        financialResources: input.financialResources,
        educationBackground: input.educationBackground ?? null,
        interests: input.interests,
        dreams: input.dreams,
        familySupport: input.familySupport,
        responsibilities: input.responsibilities,
        lifestylePreferences: (input.lifestylePreferences ?? {}) as Prisma.InputJsonValue,
        realLifeBaseline: input.realLifeBaseline
          ? (input.realLifeBaseline as Prisma.InputJsonValue)
          : undefined,
      },
    });

    // If REWRITE_PAST, also store a separate read-only real-life anchor universe if baseline provided
    if (input.mode === "REWRITE_PAST" && input.realLifeBaseline) {
      await tx.universe.create({
        data: {
          characterId: character.id,
          userId: actor.userId,
          guestSessionId: actor.guestSessionId,
          name: "Original Life Baseline",
          description: "Preserved original timeline anchor separated from fictional branches.",
          color: "#687B59",
          isOriginal: true,
          isRealLife: true,
          seed: `${seed}_baseline`,
          currentAge: input.startingAge,
          currentYear,
          currentChapter,
          currentLocation: initialLocation,
          status: "PAUSED",
        },
      });
    }

    const rawPrefs = (input.lifestylePreferences ?? {}) as Record<string, unknown>;
    const requestedBeats =
      typeof rawPrefs.targetBeats === "number" && rawPrefs.targetBeats >= 4 && rawPrefs.targetBeats <= 25
        ? Math.round(rawPrefs.targetBeats)
        : null;
    const baseSchedule = buildAgeSchedule(input.mode, input.startingAge);
    const ageSchedule =
      requestedBeats && requestedBeats !== baseSchedule.length
        ? Array.from({ length: requestedBeats }, (_, i) => {
            const startAge = baseSchedule[0];
            const endAge = input.mode === "SIMULATE_FUTURE" ? startAge + 28 : 55;
            return Math.round(startAge + ((endAge - startAge) * i) / Math.max(1, requestedBeats - 1));
          })
        : baseSchedule;
    const openingAge =
      input.mode === "REWRITE_PAST" || input.mode === "NEW_LIFE"
        ? ageSchedule[0]
        : input.startingAge;
    const openingYear = input.birthYear + openingAge;
    const openingChapter = getChapterForAge(openingAge);

    const universe = await tx.universe.create({
      data: {
        characterId: character.id,
        userId: actor.userId,
        guestSessionId: actor.guestSessionId,
        name:
          input.universeName ||
          (input.mode === "REWRITE_PAST"
            ? "The Path Rewritten"
            : input.mode === "SIMULATE_FUTURE"
            ? "Horizon Ahead"
            : "Another Beginning"),
        description:
          input.mode === "REWRITE_PAST"
            ? "Exploring how an earlier crossroads might have unfolded."
            : input.mode === "SIMULATE_FUTURE"
            ? "Exploring fictional future possibilities."
            : "A fictional alternate Bangladeshi life story.",
        color: "#8B5CF6",
        isOriginal: true,
        isRealLife: false,
        seed,
        currentAge: openingAge,
        currentYear: openingYear,
        currentChapter: openingChapter,
        currentLocation: initialLocation,
        status: "ACTIVE",
        archetypeKey: archetype.key,
      },
    });

    await tx.lifeState.create({
      data: {
        universeId: universe.id,
        ...initialState.attributes,
        monthlyIncomeBdt: initialState.monthlyIncomeBdt,
        monthlyExpenseBdt: initialState.monthlyExpenseBdt,
        savingsBdt: initialState.savingsBdt,
        skills: initialState.skills,
        flags: initialState.flags,
        completedEventIds: initialState.completedEventIds,
        chosenEventChoices: initialState.chosenEventChoices,
        customAttributes: {
          beatIndex: 0,
          totalBeats: ageSchedule.length,
          storyOutputLanguage: input.storyOutputLanguage || "en",
          upbringingText: input.upbringingText || initialLocation,
          childhoodDream: input.childhoodDream || input.dreams[0] || "finding a meaningful path",
          currentActivity: input.currentActivity || "",
          alternateDesire: input.alternateDesire || "",
          ageSchedule,
          importantFacts: [],
          narrativeSummary: "",
          inferredTags: input.inferredTags || input.interests,
        } as Prisma.InputJsonValue,
      },
    });

    await tx.simulationSetting.create({
      data: {
        universeId: universe.id,
        timeHorizonYears: input.timeHorizonYears ?? (input.mode === "SIMULATE_FUTURE" ? 10 : null),
        parameters: {},
      },
    });

    await tx.timelineNode.create({
      data: {
        universeId: universe.id,
        sequenceIndex: 0,
        age: input.startingAge,
        year: currentYear,
        chapter: currentChapter,
        eventTitleEn: "A New Horizon Begins",
        eventTitleBn: "নতুন এক দিগন্তের সূচনা",
        narrativeEn: `${character.name}'s fictional journey opens in ${initialLocation} in ${currentYear}, age ${input.startingAge}.`,
        narrativeBn: `${currentYear} সালে ${input.startingAge} বছর বয়সে ${initialLocation}-এ শুরু হলো ${character.name}-এর কাল্পনিক সমান্তরাল যাত্রা।`,
        location: initialLocation,
        illustrationKey: "hero-crossroads",
        isTurningPoint: true,
        isSavePoint: true,
        savePointLabel: "Starting Point",
        stateSnapshot: initialState as unknown as Prisma.InputJsonValue,
        effectsApplied: {},
      },
    });

    // Seed initial family & childhood relationships
    await tx.relationship.createMany({
      data: [
        {
          universeId: universe.id,
          name: "Ma & Baba (Parents)",
          role: "FAMILY",
          closeness: input.familySupport === "warm" ? 85 : 72,
          metAtAge: 0,
          notesEn: "The anchors of your early memories and family home.",
          notesBn: "আপনার শৈশব, ঘর আর ভালোবাসার প্রথম আশ্রয়।",
        },
        {
          universeId: universe.id,
          name: "Childhood Best Friend",
          role: "FRIEND",
          closeness: 68,
          metAtAge: Math.min(input.startingAge, 6),
          notesEn: "Shared tiffin, rain-soaked afternoons, and unspoken dreams.",
          notesBn: "একসাথে টিফিন, বৃষ্টির বিকেল আর অজস্র স্বপ্নের সঙ্গী।",
        },
      ],
    });

    return { character, universe };
  });
}

export async function getOwnedUniverseWithDetails(universeId: string, actor: ActorIdentity) {
  const universe = await prisma.universe.findUnique({
    where: { id: universeId },
    include: {
      character: true,
      lifeState: true,
      timelineNodes: { orderBy: { sequenceIndex: "asc" } },
      pendingEffects: { orderBy: { triggerAge: "asc" } },
      relationships: { orderBy: { closeness: "desc" } },
      milestones: { orderBy: { age: "asc" } },
      simulationSetting: true,
      parentUniverse: { select: { id: true, name: true, color: true } },
      childUniverses: { select: { id: true, name: true, color: true, currentAge: true, currentChapter: true } },
    },
  });

  if (!universe) throw new Error("NOT_FOUND");
  if (!isOwnedByActor(universe, actor)) throw new Error("FORBIDDEN");
  return universe;
}

export async function getNextEventForUniverse(universeId: string, actor: ActorIdentity) {
  const universe = await getOwnedUniverseWithDetails(universeId, actor);
  if (!universe.lifeState) throw new Error("NOT_FOUND");

  const events = await loadPublishedEvents();
  const state = lifeStateRowToSnapshot(universe.lifeState);
  const ctx = characterRowToContext(universe.character);
  const stepIndex = universe.timelineNodes.length;
  const preferredFollowUp =
    typeof state.flags["__pendingFollowUp"] === "string"
      ? state.flags["__pendingFollowUp"]
      : null;

  const nextEvent = selectNextEvent(
    events,
    state,
    ctx,
    universe.currentAge,
    universe.currentYear,
    universe.seed,
    stepIndex,
    preferredFollowUp
  );

  return { universe, nextEvent, state };
}

export async function submitChoiceForUniverse(
  universeId: string,
  eventCode: string,
  choiceId: string,
  idempotencyKey: string,
  actor: ActorIdentity
) {
  const events = await loadPublishedEvents();
  const event = events.find((e) => e.code === eventCode);
  if (!event) throw new Error("NOT_FOUND");

  return prisma.$transaction(async (tx) => {
    const universe = await tx.universe.findUnique({
      where: { id: universeId },
      include: {
        character: true,
        lifeState: true,
        pendingEffects: { where: { status: "PENDING" } },
        timelineNodes: { orderBy: { sequenceIndex: "desc" }, take: 1 },
      },
    });

    if (!universe || !universe.lifeState) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(universe, actor)) throw new Error("FORBIDDEN");

    // Strict idempotency check to prevent duplicate submissions on retries or double-clicks
    const existingNode = await tx.timelineNode.findUnique({
      where: {
        universeId_idempotencyKey: { universeId, idempotencyKey },
      },
    });
    if (existingNode) {
      return { node: existingNode, idempotentReplay: true, triggeredButterfly: [] as PendingEffectRecord[] };
    }

    const currentState = lifeStateRowToSnapshot(universe.lifeState);
    if (currentState.completedEventIds.includes(event.code)) {
      const prevNode = await tx.timelineNode.findFirst({
        where: { universeId, eventId: event.code },
        orderBy: { sequenceIndex: "desc" },
      });
      if (prevNode) {
        return { node: prevNode, idempotentReplay: true, triggeredButterfly: [] as PendingEffectRecord[] };
      }
    }

    const pendingRecords: PendingEffectRecord[] = universe.pendingEffects.map((p) => ({
      id: p.id,
      triggerAge: p.triggerAge,
      triggerChapter: p.triggerChapter,
      triggerTag: p.triggerTag,
      effectType: p.effectType,
      payload: p.payload as PendingEffectRecord["payload"],
      reasonEn: p.reasonEn,
      reasonBn: p.reasonBn,
      status: p.status,
    }));

    const latestNode = universe.timelineNodes[0];
    const nextSeq = (latestNode?.sequenceIndex ?? -1) + 1;

    const result = applyChoiceToState(
      event,
      choiceId,
      currentState,
      pendingRecords,
      universe.currentAge,
      universe.character.birthYear,
      universe.currentLocation,
      universe.seed,
      nextSeq
    );

    // Store or clear followUpEventCode in flags
    const nextFlags = { ...result.nextState.flags };
    if (result.followUpEventCode) {
      nextFlags["__pendingFollowUp"] = result.followUpEventCode;
    } else {
      delete nextFlags["__pendingFollowUp"];
    }
    result.nextState.flags = nextFlags;

    const choice = event.choices.find((c) => c.id === choiceId)!;

    const node = await tx.timelineNode.create({
      data: {
        universeId,
        parentNodeId: latestNode?.id ?? null,
        sequenceIndex: nextSeq,
        age: universe.currentAge,
        year: universe.currentYear,
        chapter: universe.currentChapter,
        eventId: event.code,
        eventVersion: 1,
        eventTitleEn: event.titleEn,
        eventTitleBn: event.titleBn,
        narrativeEn: event.descriptionEn,
        narrativeBn: event.descriptionBn,
        choiceId: choice.id,
        choiceLabelEn: choice.labelEn,
        choiceLabelBn: choice.labelBn,
        outcomeEn: choice.outcomeEn,
        outcomeBn: choice.outcomeBn,
        location: result.nextLocation,
        illustrationKey: event.illustrationKey,
        isTurningPoint: result.isTurningPoint,
        stateSnapshot: result.nextState as unknown as Prisma.InputJsonValue,
        effectsApplied: result.appliedAttributeDeltas as unknown as Prisma.InputJsonValue,
        butterflyReasonEn: result.butterflyReasonEn,
        butterflyReasonBn: result.butterflyReasonBn,
        idempotencyKey,
      },
    });

    await tx.decision.create({
      data: {
        universeId,
        timelineNodeId: node.id,
        eventId: event.code,
        choiceId: choice.id,
        age: universe.currentAge,
        year: universe.currentYear,
        chapter: universe.currentChapter,
        idempotencyKey,
      },
    });

    await tx.lifeState.update({
      where: { universeId },
      data: {
        ...result.nextState.attributes,
        monthlyIncomeBdt: result.nextState.monthlyIncomeBdt,
        monthlyExpenseBdt: result.nextState.monthlyExpenseBdt,
        savingsBdt: result.nextState.savingsBdt,
        skills: result.nextState.skills,
        flags: result.nextState.flags,
        completedEventIds: result.nextState.completedEventIds,
        chosenEventChoices: result.nextState.chosenEventChoices,
      },
    });

    // Mark triggered pending effects
    const triggeredIds = result.triggeredPendingEffects
      .map((p) => p.id)
      .filter((id): id is string => Boolean(id));
    if (triggeredIds.length > 0) {
      await tx.pendingEffect.updateMany({
        where: { id: { in: triggeredIds } },
        data: { status: "TRIGGERED", triggeredAt: new Date() },
      });
    }

    // Persist new butterfly delayed effects
    if (result.newPendingEffects.length > 0) {
      await tx.pendingEffect.createMany({
        data: result.newPendingEffects.map((pe) => ({
          universeId,
          sourceNodeId: node.id,
          triggerAge: pe.triggerAge,
          triggerChapter: pe.triggerChapter ?? null,
          triggerTag: pe.triggerTag ?? null,
          effectType: pe.effectType,
          payload: pe.payload as Prisma.InputJsonValue,
          reasonEn: pe.reasonEn,
          reasonBn: pe.reasonBn,
          status: "PENDING",
        })),
      });
    }

    // Persist milestone if choice triggered one
    if (result.milestone) {
      await tx.milestone.create({
        data: {
          universeId,
          timelineNodeId: node.id,
          age: universe.currentAge,
          year: universe.currentYear,
          chapter: universe.currentChapter,
          category: result.milestone.category,
          titleEn: result.milestone.titleEn,
          titleBn: result.milestone.titleBn,
          summaryEn: result.milestone.summaryEn,
          summaryBn: result.milestone.summaryBn,
        },
      });
    }

    // Update or create relationship
    if (result.relationshipDelta) {
      const existingRel = await tx.relationship.findFirst({
        where: { universeId, name: result.relationshipDelta.name },
      });
      if (existingRel) {
        await tx.relationship.update({
          where: { id: existingRel.id },
          data: {
            closeness: Math.max(0, Math.min(100, existingRel.closeness + result.relationshipDelta.closenessDelta)),
            notesEn: result.relationshipDelta.notesEn ?? existingRel.notesEn,
            notesBn: result.relationshipDelta.notesBn ?? existingRel.notesBn,
          },
        });
      } else {
        await tx.relationship.create({
          data: {
            universeId,
            name: result.relationshipDelta.name,
            role: result.relationshipDelta.role,
            closeness: Math.max(10, Math.min(100, 55 + result.relationshipDelta.closenessDelta)),
            metAtAge: universe.currentAge,
            notesEn: result.relationshipDelta.notesEn ?? null,
            notesBn: result.relationshipDelta.notesBn ?? null,
          },
        });
      }
    }

    const turningPoints = await tx.timelineNode.count({
      where: { universeId, isTurningPoint: true },
    });
    const archetype = computeArchetype(result.nextState, turningPoints);

    const updatedUniverse = await tx.universe.update({
      where: { id: universeId },
      data: {
        currentAge: result.nextAge,
        currentYear: result.nextYear,
        currentChapter: result.nextChapter,
        currentLocation: result.nextLocation,
        archetypeKey: archetype.key,
        status: result.nextAge >= 85 ? "COMPLETED" : "ACTIVE",
      },
    });

    return {
      node,
      universe: updatedUniverse,
      lifeState: result.nextState,
      triggeredButterfly: result.triggeredPendingEffects,
      idempotentReplay: false,
    };
  });
}

export async function branchUniverseFromNode(
  sourceUniverseId: string,
  nodeId: string,
  options: { name: string; color?: string; description?: string },
  actor: ActorIdentity
) {
  if (!actor.userId && actor.guestSessionId) {
    const existingCount = await prisma.universe.count({
      where: { guestSessionId: actor.guestSessionId, isRealLife: false },
    });
    if (existingCount >= GUEST_MAX_UNIVERSES) {
      throw new Error("GUEST_LIMIT_REACHED");
    }
  }

  return prisma.$transaction(async (tx) => {
    const source = await tx.universe.findUnique({
      where: { id: sourceUniverseId },
      include: {
        character: true,
        lifeState: true,
        timelineNodes: { orderBy: { sequenceIndex: "asc" } },
        relationships: true,
        milestones: true,
        pendingEffects: { where: { status: "PENDING" } },
      },
    });

    if (!source) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(source, actor)) throw new Error("FORBIDDEN");

    const branchNode = source.timelineNodes.find((n) => n.id === nodeId);
    if (!branchNode) throw new Error("NOT_FOUND");

    const ancestorNodes = source.timelineNodes.filter(
      (n) => n.sequenceIndex <= branchNode.sequenceIndex
    );

    const snapshot = branchNode.stateSnapshot as unknown as SimulationStateSnapshot;
    const attrs: LifeAttributes = snapshot?.attributes ?? {
      educationExperience: 20,
      technicalExperience: 15,
      creativeDevelopment: 15,
      careerExperience: 10,
      financialResources: 35,
      availableTime: 70,
      socialConnections: 45,
      familyResponsibilities: 30,
      personalFreedom: 55,
      personalSatisfaction: 55,
    };

    const nextAge = branchNode.sequenceIndex === 0 ? branchNode.age : branchNode.age + 1;
    const nextYear = source.character.birthYear + nextAge;
    const nextChapter = getChapterForAge(nextAge);

    const childUniverse = await tx.universe.create({
      data: {
        characterId: source.characterId,
        userId: actor.userId,
        guestSessionId: actor.guestSessionId,
        parentUniverseId: source.id,
        branchFromNodeId: branchNode.id,
        name: options.name,
        description:
          options.description ||
          `Branched from "${source.name}" at age ${branchNode.age} (${branchNode.eventTitleEn}).`,
        color: options.color || "#14B8A6",
        isOriginal: false,
        isRealLife: false,
        seed: `${source.seed}_br_${generateOpaqueToken(5)}`,
        currentAge: nextAge,
        currentYear: nextYear,
        currentChapter: nextChapter,
        currentLocation: branchNode.location,
        status: "ACTIVE",
        archetypeKey: source.archetypeKey,
      },
    });

    const sourceCustom =
      source.lifeState?.customAttributes &&
      typeof source.lifeState.customAttributes === "object" &&
      !Array.isArray(source.lifeState.customAttributes)
        ? (source.lifeState.customAttributes as Record<string, unknown>)
        : {};

    await tx.lifeState.create({
      data: {
        universeId: childUniverse.id,
        ...attrs,
        monthlyIncomeBdt: snapshot?.monthlyIncomeBdt ?? 0,
        monthlyExpenseBdt: snapshot?.monthlyExpenseBdt ?? 0,
        savingsBdt: snapshot?.savingsBdt ?? 0,
        skills: snapshot?.skills ?? [],
        flags: snapshot?.flags ?? {},
        completedEventIds: snapshot?.completedEventIds ?? [],
        chosenEventChoices: snapshot?.chosenEventChoices ?? {},
        customAttributes: {
          ...sourceCustom,
          beatIndex: Math.max(0, branchNode.sequenceIndex),
        } as Prisma.InputJsonValue,
      },
    });

    // Copy immutable ancestor chain nodes cleanly so parent & child remain completely independent
    let prevCreatedId: string | null = null;
    for (const anc of ancestorNodes) {
      const created: { id: string } = await tx.timelineNode.create({
        data: {
          universeId: childUniverse.id,
          parentNodeId: prevCreatedId,
          sequenceIndex: anc.sequenceIndex,
          age: anc.age,
          year: anc.year,
          chapter: anc.chapter,
          eventId: anc.eventId,
          eventVersion: anc.eventVersion,
          eventTitleEn: anc.eventTitleEn,
          eventTitleBn: anc.eventTitleBn,
          narrativeEn: anc.narrativeEn,
          narrativeBn: anc.narrativeBn,
          choiceId: anc.choiceId,
          choiceLabelEn: anc.choiceLabelEn,
          choiceLabelBn: anc.choiceLabelBn,
          outcomeEn: anc.outcomeEn,
          outcomeBn: anc.outcomeBn,
          location: anc.location,
          illustrationKey: anc.illustrationKey,
          isTurningPoint: anc.isTurningPoint,
          isSavePoint: anc.id === branchNode.id ? true : anc.isSavePoint,
          savePointLabel: anc.id === branchNode.id ? "Branch Point" : anc.savePointLabel,
          stateSnapshot: anc.stateSnapshot as Prisma.InputJsonValue,
          effectsApplied: anc.effectsApplied as Prisma.InputJsonValue,
          butterflyReasonEn: anc.butterflyReasonEn,
          butterflyReasonBn: anc.butterflyReasonBn,
        },
      });
      prevCreatedId = created.id;
    }

    // Copy relationships that existed at or before the branch age
    const validRels = source.relationships.filter((r) => r.metAtAge <= branchNode.age);
    if (validRels.length > 0) {
      await tx.relationship.createMany({
        data: validRels.map((r) => ({
          universeId: childUniverse.id,
          name: r.name,
          role: r.role,
          closeness: r.closeness,
          status: r.status,
          metAtAge: r.metAtAge,
          notesEn: r.notesEn,
          notesBn: r.notesBn,
        })),
      });
    }

    // Copy milestones up to branch age
    const validMilestones = source.milestones.filter((m) => m.age <= branchNode.age);
    if (validMilestones.length > 0) {
      await tx.milestone.createMany({
        data: validMilestones.map((m) => ({
          universeId: childUniverse.id,
          age: m.age,
          year: m.year,
          chapter: m.chapter,
          category: m.category,
          titleEn: m.titleEn,
          titleBn: m.titleBn,
          summaryEn: m.summaryEn,
          summaryBn: m.summaryBn,
          isFavorite: m.isFavorite,
        })),
      });
    }

    // Copy pending butterfly effects scheduled after the branch age
    const validPending = source.pendingEffects.filter((p) => p.triggerAge >= nextAge);
    if (validPending.length > 0) {
      await tx.pendingEffect.createMany({
        data: validPending.map((p) => ({
          universeId: childUniverse.id,
          triggerAge: p.triggerAge,
          triggerChapter: p.triggerChapter,
          triggerTag: p.triggerTag,
          effectType: p.effectType,
          payload: p.payload as Prisma.InputJsonValue,
          reasonEn: p.reasonEn,
          reasonBn: p.reasonBn,
          status: "PENDING",
        })),
      });
    }

    return childUniverse;
  });
}
