import { z } from "zod";
import { prisma } from "@/lib/db";
import { isOwnedByActor } from "@/lib/auth";
import {
  lifeStateRowToSnapshot,
  loadPublishedEvents,
  type ActorIdentity,
} from "@/lib/simulation-service";
import {
  applyChoiceToState,
  computeArchetype,
  getChapterForAge,
  selectNextEvent,
} from "@/domain/simulation/engine";
import {
  parseBanglishInput,
  validateCustomDecisionSafety,
  type StoryOutputLanguage,
} from "@/domain/nlu/banglish";
import { understandNaturalUserInput } from "@/lib/nlu-service";
import { resolveSceneAsset } from "@/domain/scenes/catalog";
import { logger } from "@/lib/logger";
import type { StoryEvent } from "@/domain/events/schema";
import type { PendingEffectRecord } from "@/domain/simulation/types";
import type { Prisma } from "@prisma/client";

export interface CinematicStoryMeta {
  beatIndex: number;
  totalBeats: number;
  storyOutputLanguage: StoryOutputLanguage;
  upbringingText: string;
  childhoodDream: string;
  currentActivity: string;
  alternateDesire: string;
  ageSchedule: number[];
  importantFacts: string[];
  narrativeSummary: string;
  inferredTags: string[];
}

export interface CinematicSceneChoice {
  id: string;
  labelEn: string;
  labelBn: string;
  labelBanglish: string;
  isTurningPoint?: boolean;
}

export interface CinematicSceneView {
  code: string;
  beatIndex: number;
  totalBeats: number;
  age: number;
  year: number;
  location: string;
  titleEn: string;
  titleBn: string;
  titleBanglish: string;
  narrativeEn: string;
  narrativeBn: string;
  narrativeBanglish: string;
  illustrationKey: string;
  tags: string[];
  choices: CinematicSceneChoice[];
  isFinalBeat: boolean;
}

export function buildAgeSchedule(
  mode: "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE" | "PARALLEL_UNIVERSE",
  currentAge: number
): number[] {
  if (mode === "SIMULATE_FUTURE") {
    const base = Math.max(15, Math.min(55, currentAge));
    return [base, base + 1, base + 3, base + 5, base + 8, base + 11, base + 15, base + 19, base + 24, base + 30];
  }
  if (mode === "REWRITE_PAST") {
    const start = Math.max(8, Math.min(16, currentAge - 8));
    return [start, start + 2, start + 5, start + 8, start + 11, start + 14, start + 18, start + 22, start + 27, start + 33];
  }
  return [8, 11, 15, 18, 21, 25, 29, 34, 42, 55];
}

export function extractStoryMeta(
  customAttributes: Prisma.JsonValue | null | undefined,
  character: {
    mode: "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE" | "PARALLEL_UNIVERSE";
    startingAge: number;
    district: string | null;
    division: string | null;
    settlementType: string;
    dreams: Prisma.JsonValue;
    interests: Prisma.JsonValue;
    realLifeBaseline: Prisma.JsonValue;
  }
): CinematicStoryMeta {
  const raw =
    customAttributes && typeof customAttributes === "object" && !Array.isArray(customAttributes)
      ? (customAttributes as Record<string, unknown>)
      : {};
  const baseline =
    character.realLifeBaseline &&
    typeof character.realLifeBaseline === "object" &&
    !Array.isArray(character.realLifeBaseline)
      ? (character.realLifeBaseline as Record<string, unknown>)
      : {};

  const ageSchedule = Array.isArray(raw.ageSchedule)
    ? (raw.ageSchedule as number[])
    : buildAgeSchedule(character.mode, character.startingAge);

  return {
    beatIndex: typeof raw.beatIndex === "number" ? raw.beatIndex : 0,
    totalBeats: typeof raw.totalBeats === "number" ? raw.totalBeats : ageSchedule.length,
    storyOutputLanguage:
      raw.storyOutputLanguage === "bn" || raw.storyOutputLanguage === "banglish"
        ? raw.storyOutputLanguage
        : "en",
    upbringingText:
      typeof raw.upbringingText === "string"
        ? raw.upbringingText
        : typeof baseline.upbringingText === "string"
        ? baseline.upbringingText
        : `${character.district || "Dhaka"} (${character.settlementType.toLowerCase()})`,
    childhoodDream:
      typeof raw.childhoodDream === "string"
        ? raw.childhoodDream
        : typeof baseline.childhoodDream === "string"
        ? baseline.childhoodDream
        : Array.isArray(character.dreams) && character.dreams[0]
        ? String(character.dreams[0])
        : "exploring a meaningful path",
    currentActivity:
      typeof raw.currentActivity === "string"
        ? raw.currentActivity
        : typeof baseline.currentActivity === "string"
        ? baseline.currentActivity
        : "",
    alternateDesire:
      typeof raw.alternateDesire === "string"
        ? raw.alternateDesire
        : typeof baseline.alternateDesire === "string"
        ? baseline.alternateDesire
        : typeof baseline.turningPointPrompt === "string"
        ? baseline.turningPointPrompt
        : "",
    ageSchedule,
    importantFacts: Array.isArray(raw.importantFacts) ? (raw.importantFacts as string[]) : [],
    narrativeSummary: typeof raw.narrativeSummary === "string" ? raw.narrativeSummary : "",
    inferredTags: Array.isArray(raw.inferredTags)
      ? (raw.inferredTags as string[])
      : Array.isArray(character.interests)
      ? (character.interests as string[])
      : [],
  };
}

/**
 * Generates a deeply personalized opening scene (Beat 0) directly reflecting the user's
 * conversational introduction (e.g. village + pilot dream + coding curiosity).
 */
export function buildPersonalizedOpeningScene(
  characterName: string,
  birthYear: number,
  location: string,
  meta: CinematicStoryMeta
): CinematicSceneView {
  const age = meta.ageSchedule[0] ?? 10;
  const year = birthYear + age;
  const dreamText = meta.childhoodDream || "a quiet dream";
  const altText = meta.alternateDesire || "a new curiosity";

  const hasPilot = /pilot|aviation|sky|বিমান|পাইলট/i.test(`${dreamText} ${meta.inferredTags.join(" ")}`);
  const hasCoding = /cod|program|computer|tech|কোডিং|প্রোগ্রামিং/i.test(`${altText} ${meta.inferredTags.join(" ")}`);
  const isVillage = /village|gram|গ্রাম/i.test(meta.upbringingText);

  if (hasPilot && hasCoding) {
    return {
      code: "cinema_opening_crossroads",
      beatIndex: 0,
      totalBeats: meta.totalBeats,
      age,
      year,
      location,
      illustrationKey: isVillage ? "chapter-childhood" : "chapter-primary",
      tags: ["village", "pilot", "programming", "childhood"],
      isFinalBeat: false,
      titleEn: "Under Passing Wings & Glowing Screens",
      titleBn: "আকাশে ডানা আর কম্পিউটারের প্রথম ডাক",
      titleBanglish: "Akashe Dana ar Computer-er Prothom Dak",
      narrativeEn: `A golden afternoon settles over ${location}. ${characterName} pauses by the open field watching a silver airplane trace a white line across the sky—remembering the dream of ${dreamText}. Moments later, a school teacher invites students to stay after class to try a brand-new desktop computer for the very first time.`,
      narrativeBn: `${location}-এর সোনালি বিকেলে খোলা মাঠের পাশে দাঁড়িয়ে ${characterName} আকাশের বুকে উড়ে যাওয়া একটি বিমানের দিকে তাকিয়ে আছে—মনে ঘুরছে ${dreamText}-এর স্বপ্ন। ঠিক তখনই স্কুলের এক শিক্ষক ক্লাসের পর প্রথমবারের মতো নতুন একটি কম্পিউটারে হাত দেওয়ার সুযোগের কথা জানালেন।`,
      narrativeBanglish: `${location}-er shonali bikele khola mather pashe dariye ${characterName} akashe ure jawa ekta biman-er dike takiye ache—mone ghurche ${dreamText}-er shopno. Thik tokhoni school-er ek teacher class-er por prothombar notun computer shekhar shujog dilen.`,
      choices: [
        {
          id: "opt_coding",
          labelEn: "Stay after class and begin learning programming",
          labelBn: "ক্লাসের পর থেকে গিয়ে প্রোগ্রামিং শেখা শুরু করো",
          labelBanglish: "Class-er por theke giye programming shekha shuru koro",
          isTurningPoint: true,
        },
        {
          id: "opt_dream",
          labelEn: "Focus on science and mathematics to chase the sky",
          labelBn: "আকাশে ওড়ার স্বপ্নে বিজ্ঞান আর গণিতে মন দাও",
          labelBanglish: "Akashe orar shopne science ar math-e mon dao",
          isTurningPoint: true,
        },
        {
          id: "opt_both",
          labelEn: "Try to balance both curiosities in your own way",
          labelBn: "দুটো আগ্রহকেই একসাথে এগিয়ে নেওয়ার চেষ্টা করো",
          labelBanglish: "Duto agrohokei eksathe egiye newar cheshta koro",
        },
        {
          id: "opt_childhood",
          labelEn: "Enjoy the afternoon with friends before deciding anything",
          labelBn: "কোনো চাপ না নিয়ে বন্ধুদের সাথে শৈশবের বিকেল উপভোগ করো",
          labelBanglish: "Kono chap na niye bondhuder sathe shoishober bikel upobhog koro",
        },
      ],
    };
  }

  return {
    code: "cinema_opening_crossroads",
    beatIndex: 0,
    totalBeats: meta.totalBeats,
    age,
    year,
    location,
    illustrationKey: resolveSceneAsset({
      age,
      location,
      tags: meta.inferredTags,
    }).key,
    tags: meta.inferredTags.length > 0 ? meta.inferredTags : ["crossroads"],
    isFinalBeat: false,
    titleEn: "The Quiet Crossroads",
    titleBn: "জীবনের প্রথম নীরব সন্ধিক্ষণ",
    titleBanglish: "Jiboner Prothom Nirob Shondhikkhon",
    narrativeEn: `It is ${year} in ${location}. At age ${age}, ${characterName} carries a quiet childhood dream—${dreamText}—while a new doorway opens around ${altText}. Nothing is guaranteed yet, only the feeling that this afternoon could gently bend the story ahead.`,
    narrativeBn: `সাল ${year}, স্থান ${location}। ${age} বছর বয়সী ${characterName}-এর মনে তখন ${dreamText}-এর স্বপ্ন, আর ঠিক এই সময়েই সামনে খুলে যাচ্ছে ${altText}-এর নতুন এক জানালা। কোনো কিছুই নিশ্চিত নয়—তবু মনে হচ্ছে আজকের বিকেলটাই আগামী গল্পের মোড় ঘুরিয়ে দিতে পারে।`,
    narrativeBanglish: `Shal ${year}, ${location}. ${age} bochor boyoshi ${characterName}-er mone tokhon ${dreamText}-er shopno, ar thik ei shomoyei shamne khule jacche ${altText}-er notun ek janala. Kono kichui nishchit noy—tobu mone hocche ajker bikeltai agami golper mor ghuriye dite pare.`,
    choices: [
      {
        id: "opt_embrace_alt",
        labelEn: `Take the bold step toward ${altText}`,
        labelBn: `সাহস করে ${altText}-এর পথে পা বাড়াও`,
        labelBanglish: `Shahosh kore ${altText}-er pothe pa barao`,
        isTurningPoint: true,
      },
      {
        id: "opt_follow_dream",
        labelEn: `Stay loyal to the original dream (${dreamText})`,
        labelBn: `ছোটবেলার স্বপ্ন (${dreamText}) ধরে রেখে এগিয়ে যাও`,
        labelBanglish: `Chotobelar shopno (${dreamText}) dhore rekhe egiye jao`,
        isTurningPoint: true,
      },
      {
        id: "opt_blend",
        labelEn: "Explore quietly on weekends while keeping family routines steady",
        labelBn: "পরিবারের ছন্দ বজায় রেখে ছুটির দিনে নীরবে নতুন পথ পরখ করো",
        labelBanglish: "Poribarer chondo bojay rekhe chhutir dine notun poth porokh koro",
      },
    ],
  };
}

export function eventToCinematicScene(
  ev: StoryEvent,
  meta: CinematicStoryMeta,
  age: number,
  year: number,
  location: string
): CinematicSceneView {
  return {
    code: ev.code,
    beatIndex: meta.beatIndex,
    totalBeats: meta.totalBeats,
    age,
    year,
    location,
    titleEn: ev.titleEn,
    titleBn: ev.titleBn,
    titleBanglish: ev.titleEn,
    narrativeEn: ev.descriptionEn,
    narrativeBn: ev.descriptionBn,
    narrativeBanglish: `${ev.descriptionEn} (${ev.titleBn})`,
    illustrationKey: ev.illustrationKey,
    tags: ev.tags,
    isFinalBeat: meta.beatIndex >= meta.totalBeats - 1,
    choices: ev.choices.map((c) => ({
      id: c.id,
      labelEn: c.labelEn,
      labelBn: c.labelBn,
      labelBanglish: c.labelEn,
      isTurningPoint: c.isTurningPoint,
    })),
  };
}

const LlmConsequenceSchema = z.object({
  consequenceEn: z.string().min(15).max(700),
  consequenceBn: z.string().min(15).max(800),
  consequenceBanglish: z.string().min(15).max(700),
  sceneKey: z.string().optional(),
  newFact: z.string().max(140).optional(),
  milestoneTitleEn: z.string().max(100).optional(),
  milestoneTitleBn: z.string().max(120).optional(),
});

async function generateContextualConsequence(params: {
  characterName: string;
  age: number;
  nextAge: number;
  location: string;
  decisionText: string;
  normalizedMeaningEn: string;
  normalizedMeaningBn: string;
  meta: CinematicStoryMeta;
}): Promise<{
  consequenceEn: string;
  consequenceBn: string;
  consequenceBanglish: string;
  newFact: string;
  usedAi: boolean;
}> {
  const yearGap = Math.max(1, params.nextAge - params.age);
  const provider = (process.env.AI_PROVIDER || "none").toLowerCase();
  const apiKey = process.env.AI_API_KEY || "";

  if (provider !== "none" && apiKey) {
    const timeoutMs = Number(process.env.AI_TIMEOUT_MS || 12000);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const compactPrompt = [
        `Continue a realistic, emotionally resonant fictional Bangladeshi life story.`,
        `Character: ${params.characterName}, Age ${params.age} -> ${params.nextAge}, Location: ${params.location}.`,
        `Upbringing: ${params.meta.upbringingText}. Dream: ${params.meta.childhoodDream}.`,
        `Recent summary: ${params.meta.narrativeSummary || "Story just began."}`,
        `Decision just made: "${params.decisionText}" (${params.normalizedMeaningEn}).`,
        `Write a 2-sentence consequence showing both growth AND realistic trade-offs/challenges (never guarantee wealth or perfection).`,
        `Return strict JSON: { consequenceEn, consequenceBn, consequenceBanglish, newFact }.`,
      ].join("\n");

      if (provider === "openai" || provider === "custom") {
        const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1";
        const res = await fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: process.env.AI_MODEL || "gpt-4o-mini",
            messages: [{ role: "user", content: compactPrompt }],
            response_format: { type: "json_object" },
            max_tokens: 320,
            temperature: 0.7,
          }),
          signal: controller.signal,
        });
        if (res.ok) {
          const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
          const content = json.choices?.[0]?.message?.content;
          if (content) {
            const parsed = LlmConsequenceSchema.safeParse(JSON.parse(content));
            if (parsed.success) {
              return {
                consequenceEn: parsed.data.consequenceEn,
                consequenceBn: parsed.data.consequenceBn,
                consequenceBanglish: parsed.data.consequenceBanglish,
                newFact: parsed.data.newFact || `At age ${params.age}: ${params.normalizedMeaningEn}`,
                usedAi: true,
              };
            }
          }
        }
      }
    } catch (err) {
      logger.warn("Story Director LLM fallback used", {
        error: err instanceof Error ? err.message : "unknown",
      });
    } finally {
      clearTimeout(timer);
    }
  }

  // Rich deterministic contextual consequence with realistic trade-offs
  return {
    consequenceEn: `Over the next ${yearGap} ${yearGap === 1 ? "year" : "years"}, choosing "${params.normalizedMeaningEn}" opened quiet new doors for ${params.characterName}. There were late nights, moments of self-doubt, and trade-offs with free time—yet that choice left an unmistakable mark on the chapter ahead.`,
    consequenceBn: `পরের ${yearGap} বছরে "${params.normalizedMeaningBn}" সিদ্ধান্তটি ${params.characterName}-এর সামনে নতুন একটি জগৎ খুলে দিল। পথে ছিল রাত জাগা পরিশ্রম, দ্বিধা আর কিছু ত্যাগ—তবু সেই পদক্ষেপটাই গল্পের পরবর্তী অধ্যায়কে আলাদা রং দিল।`,
    consequenceBanglish: `Porer ${yearGap} bochore "${params.decisionText}" shiddhanto-ta ${params.characterName}-er shamne notun ekta jogot khule dilo. Pothe chilo rat jaga porishrom, didha ar kichu tyag—tobu shei podokkheptai poroborti odhyayke alada rong dilo.`,
    newFact: `Age ${params.age}: ${params.normalizedMeaningEn}`,
    usedAi: false,
  };
}

export function buildTimeJumpText(yearGap: number): {
  en: string;
  bn: string;
  banglish: string;
} {
  if (yearGap <= 1) {
    return {
      en: "A quiet year passes...",
      bn: "একটি বছর কেটে গেল...",
      banglish: "Ekti bochor kete gelo...",
    };
  }
  return {
    en: `${yearGap} years later...`,
    bn: `${yearGap} বছর কেটে গেল...`,
    banglish: `${yearGap} bochor kete gelo...`,
  };
}

/**
 * Fetches the current cinematic scene for a universe (Beat 0 personalized opening, or contextual Beat 1..N).
 */
export async function getCinematicStateForUniverse(universeId: string, actor: ActorIdentity) {
  const universe = await prisma.universe.findUnique({
    where: { id: universeId },
    include: {
      character: true,
      lifeState: true,
      timelineNodes: { orderBy: { sequenceIndex: "asc" } },
      milestones: { orderBy: { age: "asc" } },
      relationships: { orderBy: { closeness: "desc" } },
    },
  });
  if (!universe || !universe.lifeState) throw new Error("NOT_FOUND");
  if (!isOwnedByActor(universe, actor)) throw new Error("FORBIDDEN");

  const meta = extractStoryMeta(universe.lifeState.customAttributes, universe.character);
  const completed = meta.beatIndex >= meta.totalBeats || universe.status === "COMPLETED";

  if (completed) {
    return {
      universe,
      meta,
      scene: null,
      completed: true,
    };
  }

  if (meta.beatIndex === 0 && universe.timelineNodes.length <= 1) {
    const opening = buildPersonalizedOpeningScene(
      universe.character.name,
      universe.character.birthYear,
      universe.currentLocation,
      meta
    );
    return { universe, meta, scene: opening, completed: false };
  }

  const events = await loadPublishedEvents();
  const snapshot = lifeStateRowToSnapshot(universe.lifeState);
  const nextEv = selectNextEvent(
    events,
    snapshot,
    {
      name: universe.character.name,
      birthYear: universe.character.birthYear,
      startingAge: universe.character.startingAge,
      mode: universe.character.mode,
      settlementType: universe.character.settlementType,
      division: universe.character.division,
      district: universe.character.district,
      country: universe.character.country,
      financialResources: universe.character.financialResources,
      familySupport: universe.character.familySupport,
      responsibilities: universe.character.responsibilities,
      interests: Array.isArray(universe.character.interests)
        ? (universe.character.interests as string[])
        : [],
      dreams: Array.isArray(universe.character.dreams)
        ? (universe.character.dreams as string[])
        : [],
    },
    universe.currentAge,
    universe.currentYear,
    universe.seed,
    universe.timelineNodes.length
  );

  if (!nextEv) {
    return { universe, meta, scene: null, completed: true };
  }

  const scene = eventToCinematicScene(
    nextEv,
    meta,
    universe.currentAge,
    universe.currentYear,
    universe.currentLocation
  );
  return { universe, meta, scene, completed: false };
}

/**
 * Processes EITHER a preset scene choice OR a free-text Custom Decision (in Bangla, English, or Banglish).
 */
export async function submitCinematicDecision(params: {
  universeId: string;
  sceneCode: string;
  choiceId?: string;
  customDecisionText?: string;
  idempotencyKey: string;
  actor: ActorIdentity;
}) {
  const isCustom = Boolean(params.customDecisionText && params.customDecisionText.trim().length > 0);
  let customParsed: ReturnType<typeof parseBanglishInput> | null = null;

  if (isCustom) {
    const raw = params.customDecisionText!.trim();
    const safety = validateCustomDecisionSafety(raw);
    if (!safety.safe) {
      return {
        status: "BLOCKED" as const,
        messageEn: safety.reasonEn || "Decision could not be accepted.",
        messageBn: safety.reasonBn || "সিদ্ধান্তটি গ্রহণ করা যায়নি।",
      };
    }

    customParsed = await understandNaturalUserInput("custom_choice", raw);
    if (customParsed.needsClarification) {
      return {
        status: "NEEDS_CLARIFICATION" as const,
        clarificationEn: customParsed.clarificationQuestionEn,
        clarificationBn: customParsed.clarificationQuestionBn,
        clarificationBanglish: customParsed.clarificationQuestionBanglish,
      };
    }
  }

  const events = await loadPublishedEvents();

  // Pre-load universe outside transaction so optional AI calls NEVER hold a DB transaction open!
  const preUniverse = await prisma.universe.findUnique({
    where: { id: params.universeId },
    include: {
      character: true,
      lifeState: true,
    },
  });
  if (!preUniverse || !preUniverse.lifeState) throw new Error("NOT_FOUND");
  if (!isOwnedByActor(preUniverse, params.actor)) throw new Error("FORBIDDEN");

  const preMeta = extractStoryMeta(preUniverse.lifeState.customAttributes, preUniverse.character);
  const preNextBeatIndex = preMeta.beatIndex + 1;
  const preScheduledNextAge =
    preMeta.ageSchedule[preNextBeatIndex] ?? Math.min(82, preUniverse.currentAge + 3);
  const preNextAge = Math.max(preUniverse.currentAge + 1, preScheduledNextAge);
  const matchedCatalogEvent = events.find((e) => e.code === params.sceneCode);

  let precomputedConsequence: {
    consequenceEn: string;
    consequenceBn: string;
    consequenceBanglish: string;
    newFact: string;
    usedAi: boolean;
  } | null = null;

  if (isCustom || !matchedCatalogEvent || !params.choiceId) {
    const opening = buildPersonalizedOpeningScene(
      preUniverse.character.name,
      preUniverse.character.birthYear,
      preUniverse.currentLocation,
      preMeta
    );
    const openingChoice = opening.choices.find((c) => c.id === params.choiceId);
    const decisionText = isCustom
      ? params.customDecisionText!.trim()
      : openingChoice?.labelEn || "Chose a new direction";
    const decisionBn = isCustom
      ? params.customDecisionText!.trim()
      : openingChoice?.labelBn || "নতুন পথে এগিয়ে যাওয়া";

    precomputedConsequence = await generateContextualConsequence({
      characterName: preUniverse.character.name,
      age: preUniverse.currentAge,
      nextAge: preNextAge,
      location: preUniverse.currentLocation,
      decisionText,
      normalizedMeaningEn: customParsed?.normalizedMeaningEn || decisionText,
      normalizedMeaningBn: customParsed?.normalizedMeaningBn || decisionBn,
      meta: preMeta,
    });
  }

  return prisma.$transaction(async (tx) => {
    const universe = await tx.universe.findUnique({
      where: { id: params.universeId },
      include: {
        character: true,
        lifeState: true,
        pendingEffects: { where: { status: "PENDING" } },
        timelineNodes: { orderBy: { sequenceIndex: "desc" }, take: 1 },
      },
    });
    if (!universe || !universe.lifeState) throw new Error("NOT_FOUND");
    if (!isOwnedByActor(universe, params.actor)) throw new Error("FORBIDDEN");

    // Idempotency guard
    const existing = await tx.timelineNode.findUnique({
      where: {
        universeId_idempotencyKey: {
          universeId: params.universeId,
          idempotencyKey: params.idempotencyKey,
        },
      },
    });
    if (existing) {
      return {
        status: "OK" as const,
        idempotentReplay: true,
        node: existing,
        consequenceScene: {
          outcomeEn: existing.outcomeEn || "",
          outcomeBn: existing.outcomeBn || "",
          outcomeBanglish: existing.outcomeEn || "",
          timeJump: buildTimeJumpText(2),
          sceneKey: existing.illustrationKey || "chapter-school",
          completed: universe.status === "COMPLETED",
        },
      };
    }

    const meta = extractStoryMeta(universe.lifeState.customAttributes, universe.character);
    const nextBeatIndex = meta.beatIndex + 1;
    const isFinished = nextBeatIndex >= meta.totalBeats;
    const scheduledNextAge =
      meta.ageSchedule[nextBeatIndex] ?? Math.min(82, universe.currentAge + 3);
    const nextAge = Math.max(universe.currentAge + 1, scheduledNextAge);
    const nextYear = universe.character.birthYear + nextAge;
    const nextChapter = getChapterForAge(nextAge);
    const yearGap = Math.max(1, nextAge - universe.currentAge);

    const currentState = lifeStateRowToSnapshot(universe.lifeState);
    const latestNode = universe.timelineNodes[0];
    const nextSeq = (latestNode?.sequenceIndex ?? -1) + 1;

    let eventTitleEn = "A Defining Moment";
    let eventTitleBn = "একটি গুরুত্বপূর্ণ মুহূর্ত";
    let narrativeEn = "";
    let narrativeBn = "";
    let choiceLabelEn = "";
    let choiceLabelBn = "";
    let outcomeEn = "";
    let outcomeBn = "";
    let outcomeBanglish = "";
    let nextLocation = universe.currentLocation;
    let illustrationKey = resolveSceneAsset({
      age: nextAge,
      location: universe.currentLocation,
      tags: meta.inferredTags,
    }).key;
    let isTurningPoint = nextBeatIndex <= 2 || isCustom;
    let nextState = { ...currentState };
    let newFact = "";
    let milestoneToCreate: {
      category: string;
      titleEn: string;
      titleBn: string;
      summaryEn: string;
      summaryBn: string;
    } | null = null;

    if (!isCustom && matchedCatalogEvent && params.choiceId) {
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

      const applied = applyChoiceToState(
        matchedCatalogEvent,
        params.choiceId,
        currentState,
        pendingRecords,
        universe.currentAge,
        universe.character.birthYear,
        universe.currentLocation,
        universe.seed,
        nextSeq
      );

      const chosen = matchedCatalogEvent.choices.find((c) => c.id === params.choiceId)!;
      eventTitleEn = matchedCatalogEvent.titleEn;
      eventTitleBn = matchedCatalogEvent.titleBn;
      narrativeEn = matchedCatalogEvent.descriptionEn;
      narrativeBn = matchedCatalogEvent.descriptionBn;
      choiceLabelEn = chosen.labelEn;
      choiceLabelBn = chosen.labelBn;
      outcomeEn = chosen.outcomeEn;
      outcomeBn = chosen.outcomeBn;
      outcomeBanglish = chosen.outcomeEn;
      nextLocation = applied.nextLocation;
      illustrationKey = matchedCatalogEvent.illustrationKey;
      isTurningPoint = applied.isTurningPoint;
      nextState = applied.nextState;
      milestoneToCreate = applied.milestone;
      newFact = `Age ${universe.currentAge}: ${chosen.labelEn}`;
    } else {
      // Opening scene preset choice OR Custom user decision (Bengali/English/Banglish)
      const opening = buildPersonalizedOpeningScene(
        universe.character.name,
        universe.character.birthYear,
        universe.currentLocation,
        meta
      );
      const openingChoice = opening.choices.find((c) => c.id === params.choiceId);

      eventTitleEn =
        matchedCatalogEvent?.titleEn ||
        (params.sceneCode === "cinema_opening_crossroads" ? opening.titleEn : "A Crossroads Moment");
      eventTitleBn =
        matchedCatalogEvent?.titleBn ||
        (params.sceneCode === "cinema_opening_crossroads" ? opening.titleBn : "একটি সন্ধিক্ষণ");
      narrativeEn = matchedCatalogEvent?.descriptionEn || opening.narrativeEn;
      narrativeBn = matchedCatalogEvent?.descriptionBn || opening.narrativeBn;

      choiceLabelEn = isCustom
        ? params.customDecisionText!.trim()
        : openingChoice?.labelEn || "Chose a new direction";
      choiceLabelBn = isCustom
        ? params.customDecisionText!.trim()
        : openingChoice?.labelBn || "নতুন পথে এগিয়ে যাওয়া";

      const consequence = precomputedConsequence ?? {
        consequenceEn: `Over the next ${yearGap} ${yearGap === 1 ? "year" : "years"}, choosing "${choiceLabelEn}" reshaped ${universe.character.name}'s path with quiet growth and real trade-offs.`,
        consequenceBn: `পরের ${yearGap} বছরে "${choiceLabelBn}" সিদ্ধান্তটি ${universe.character.name}-এর গল্পে নতুন মোড় এনে দিল।`,
        consequenceBanglish: `Porer ${yearGap} bochore "${choiceLabelEn}" shiddhanto-ta ${universe.character.name}-er golpo bodle dilo.`,
        newFact: `Age ${universe.currentAge}: ${choiceLabelEn}`,
        usedAi: false,
      };

      outcomeEn = consequence.consequenceEn;
      outcomeBn = consequence.consequenceBn;
      outcomeBanglish = consequence.consequenceBanglish;
      newFact = consequence.newFact;

      // Apply inferred skill/tag/location evolution cleanly
      const addedTags = customParsed?.inferredTags || [];
      const addedInterests = customParsed?.inferredInterests || [];
      if (addedTags.includes("abroad")) {
        nextLocation = "London, UK (Parallel Horizon)";
        illustrationKey = "mode-abroad";
      } else if (addedTags.includes("programming") || params.choiceId === "opt_coding") {
        illustrationKey = "chapter-school";
      } else if (addedTags.includes("business")) {
        illustrationKey = "chapter-career";
      }

      nextState = {
        ...currentState,
        skills: Array.from(new Set([...currentState.skills, ...addedInterests])).slice(0, 12),
        completedEventIds: Array.from(new Set([...currentState.completedEventIds, params.sceneCode])),
        chosenEventChoices: {
          ...currentState.chosenEventChoices,
          [params.sceneCode]: isCustom ? "custom" : params.choiceId || "choice",
        },
        flags: {
          ...currentState.flags,
          ...Object.fromEntries(addedTags.map((t) => [`boost_${t}`, true])),
          ...(addedTags.includes("abroad") ? { moved_abroad: true } : {}),
          ...(addedTags.includes("business") ? { started_business: true } : {}),
        },
      };

      if (isTurningPoint) {
        milestoneToCreate = {
          category: "turning_point",
          titleEn: choiceLabelEn.slice(0, 90),
          titleBn: choiceLabelBn.slice(0, 100),
          summaryEn: outcomeEn.slice(0, 220),
          summaryBn: outcomeBn.slice(0, 240),
        };
      }
    }

    const updatedFacts = [...meta.importantFacts, newFact].slice(-12);
    const updatedSummary = updatedFacts.slice(-5).join(" → ");
    const updatedMeta: CinematicStoryMeta = {
      ...meta,
      beatIndex: nextBeatIndex,
      importantFacts: updatedFacts,
      narrativeSummary: updatedSummary,
      inferredTags: Array.from(
        new Set([...meta.inferredTags, ...(customParsed?.inferredTags || [])])
      ).slice(0, 16),
    };

    const node = await tx.timelineNode.create({
      data: {
        universeId: params.universeId,
        parentNodeId: latestNode?.id ?? null,
        sequenceIndex: nextSeq,
        age: universe.currentAge,
        year: universe.currentYear,
        chapter: universe.currentChapter,
        eventId: params.sceneCode,
        eventVersion: 2,
        eventTitleEn,
        eventTitleBn,
        narrativeEn,
        narrativeBn,
        choiceId: isCustom ? "custom" : params.choiceId || "choice",
        choiceLabelEn,
        choiceLabelBn,
        outcomeEn,
        outcomeBn,
        location: nextLocation,
        illustrationKey,
        isTurningPoint,
        stateSnapshot: nextState as unknown as Prisma.InputJsonValue,
        effectsApplied: { custom: isCustom } as Prisma.InputJsonValue,
        idempotencyKey: params.idempotencyKey,
      },
    });

    await tx.decision.create({
      data: {
        universeId: params.universeId,
        timelineNodeId: node.id,
        eventId: params.sceneCode,
        choiceId: isCustom ? "custom" : params.choiceId || "choice",
        age: universe.currentAge,
        year: universe.currentYear,
        chapter: universe.currentChapter,
        idempotencyKey: params.idempotencyKey,
      },
    });

    await tx.lifeState.update({
      where: { universeId: params.universeId },
      data: {
        ...nextState.attributes,
        monthlyIncomeBdt: nextState.monthlyIncomeBdt,
        monthlyExpenseBdt: nextState.monthlyExpenseBdt,
        savingsBdt: nextState.savingsBdt,
        skills: nextState.skills,
        flags: nextState.flags,
        completedEventIds: nextState.completedEventIds,
        chosenEventChoices: nextState.chosenEventChoices,
        customAttributes: updatedMeta as unknown as Prisma.InputJsonValue,
      },
    });

    if (milestoneToCreate) {
      await tx.milestone.create({
        data: {
          universeId: params.universeId,
          timelineNodeId: node.id,
          age: universe.currentAge,
          year: universe.currentYear,
          chapter: universe.currentChapter,
          ...milestoneToCreate,
        },
      });
    }

    const turningCount = await tx.timelineNode.count({
      where: { universeId: params.universeId, isTurningPoint: true },
    });
    const archetype = computeArchetype(nextState, turningCount);

    await tx.universe.update({
      where: { id: params.universeId },
      data: {
        currentAge: nextAge,
        currentYear: nextYear,
        currentChapter: nextChapter,
        currentLocation: nextLocation,
        archetypeKey: archetype.key,
        status: isFinished ? "COMPLETED" : "ACTIVE",
      },
    });

    return {
      status: "OK" as const,
      idempotentReplay: false,
      node,
      consequenceScene: {
        outcomeEn,
        outcomeBn,
        outcomeBanglish,
        timeJump: buildTimeJumpText(yearGap),
        sceneKey: illustrationKey,
        completed: isFinished,
      },
    };
  });
}
