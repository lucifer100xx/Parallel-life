import {
  ATTRIBUTE_KEYS,
  CHAPTER_DEFINITIONS,
  type AttributeKey,
  type StoryEvent,
} from "@/domain/events/schema";
import {
  LIFE_ARCHETYPES,
  type ArchetypeDefinition,
  type CharacterContext,
  type LifeAttributes,
  type PendingEffectRecord,
  type SimulationStateSnapshot,
} from "@/domain/simulation/types";

/**
 * Deterministic PRNG (FNV-1a hash + Mulberry32) so simulations are reproducible on replay.
 */
export function hashSeedString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createSeededRng(seed: string, stepIndex = 0): () => number {
  let a = hashSeedString(`${seed}:${stepIndex}`);
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clampAttribute(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getChapterForAge(age: number): number {
  for (const def of CHAPTER_DEFINITIONS) {
    if (age >= def.minAge && age <= def.maxAge) {
      return def.chapter;
    }
  }
  return age < 0 ? 1 : 8;
}

export function getChapterMeta(chapter: number) {
  return CHAPTER_DEFINITIONS.find((c) => c.chapter === chapter) ?? CHAPTER_DEFINITIONS[0];
}

/**
 * Creates a balanced, respectful initial life state.
 * Note: No demographic field determines someone's worth, capability, or guaranteed success.
 */
export function createInitialLifeState(ctx: CharacterContext): SimulationStateSnapshot {
  const finBase =
    ctx.financialResources === "comfortable"
      ? 55
      : ctx.financialResources === "modest"
      ? 28
      : 40;
  const respBase =
    ctx.responsibilities === "high" ? 55 : ctx.responsibilities === "light" ? 20 : 35;
  const supportBase = ctx.familySupport === "warm" || ctx.familySupport === "supportive" ? 55 : 40;

  const hasTechInterest = ctx.interests.some((i) =>
    ["programming", "technology", "electronics", "science"].includes(i.toLowerCase())
  );
  const hasCreativeInterest = ctx.interests.some((i) =>
    ["writing", "music", "design", "photography", "books", "art"].includes(i.toLowerCase())
  );

  const startingEducation = Math.min(60, Math.max(10, ctx.startingAge * 2));
  const startingCareer = ctx.startingAge >= 22 ? Math.min(45, (ctx.startingAge - 20) * 4) : 5;
  const startingIncome = ctx.startingAge >= 23 ? 28000 : 0;
  const startingExpense = ctx.startingAge >= 23 ? 22000 : 0;
  const startingSavings = ctx.startingAge >= 23 ? 45000 : 0;

  const flags: Record<string, boolean | string | number> = {
    settlement: ctx.settlementType.toLowerCase(),
    mode: ctx.mode.toLowerCase(),
  };
  for (const interest of ctx.interests.slice(0, 6)) {
    flags[`interest_${interest.toLowerCase().replace(/[^a-z0-9]/g, "_")}`] = true;
  }

  return {
    attributes: {
      educationExperience: clampAttribute(startingEducation),
      technicalExperience: clampAttribute(hasTechInterest ? 24 : 12),
      creativeDevelopment: clampAttribute(hasCreativeInterest ? 26 : 16),
      careerExperience: clampAttribute(startingCareer),
      financialResources: clampAttribute(finBase),
      availableTime: clampAttribute(80 - Math.round(respBase * 0.35)),
      socialConnections: clampAttribute(supportBase),
      familyResponsibilities: clampAttribute(respBase),
      personalFreedom: clampAttribute(62 - Math.round(respBase * 0.25)),
      personalSatisfaction: 58,
    },
    monthlyIncomeBdt: startingIncome,
    monthlyExpenseBdt: startingExpense,
    savingsBdt: startingSavings,
    skills: ctx.interests.slice(0, 3),
    flags,
    completedEventIds: [],
    chosenEventChoices: {},
  };
}

export function isEventEligible(
  event: StoryEvent,
  state: SimulationStateSnapshot,
  ctx: CharacterContext,
  currentAge: number,
  currentYear: number
): boolean {
  if (state.completedEventIds.includes(event.code)) return false;
  if (currentAge < event.minAge || currentAge > event.maxAge) return false;
  if (currentYear < event.periodStartYear || currentYear > event.periodEndYear) return false;

  // Location constraints
  const loc = event.locationConstraints;
  if (loc?.settlementTypes && loc.settlementTypes.length > 0) {
    if (!loc.settlementTypes.includes(ctx.settlementType)) return false;
  }
  if (loc?.divisions && loc.divisions.length > 0 && ctx.division) {
    if (!loc.divisions.includes(ctx.division)) return false;
  }

  // Prerequisites
  for (const prereq of event.prerequisites) {
    if (!state.completedEventIds.includes(prereq)) return false;
  }

  // Eligibility conditions
  const cond = event.eligibilityConditions;
  if (cond?.modes && cond.modes.length > 0 && !cond.modes.includes(ctx.mode)) {
    return false;
  }
  if (cond?.requiredFlags) {
    for (const f of cond.requiredFlags) {
      if (!state.flags[f]) return false;
    }
  }
  if (cond?.excludedFlags) {
    for (const f of cond.excludedFlags) {
      if (state.flags[f]) return false;
    }
  }
  if (cond?.requiredSkills) {
    for (const s of cond.requiredSkills) {
      if (!state.skills.includes(s)) return false;
    }
  }
  if (cond?.minAttributes) {
    for (const [k, minVal] of Object.entries(cond.minAttributes)) {
      const val = state.attributes[k as AttributeKey];
      if (typeof minVal === "number" && val < minVal) return false;
    }
  }
  if (cond?.maxAttributes) {
    for (const [k, maxVal] of Object.entries(cond.maxAttributes)) {
      const val = state.attributes[k as AttributeKey];
      if (typeof maxVal === "number" && val > maxVal) return false;
    }
  }

  return true;
}

export function selectNextEvent(
  events: StoryEvent[],
  state: SimulationStateSnapshot,
  ctx: CharacterContext,
  currentAge: number,
  currentYear: number,
  seed: string,
  stepIndex: number,
  preferredFollowUpCode?: string | null
): StoryEvent | null {
  // 1. Check explicit chained follow-up event first
  if (preferredFollowUpCode) {
    const followUp = events.find((e) => e.code === preferredFollowUpCode);
    if (
      followUp &&
      !state.completedEventIds.includes(followUp.code) &&
      currentYear >= followUp.periodStartYear &&
      currentYear <= followUp.periodEndYear
    ) {
      return followUp;
    }
  }

  // 2. Gather strictly eligible events for current age & historical period
  let candidates = events.filter((ev) =>
    isEventEligible(ev, state, ctx, currentAge, currentYear)
  );

  // 3. Fallback: relax settlement constraint within same chapter if user exhausted local pool
  const currentChapter = getChapterForAge(currentAge);
  if (candidates.length === 0) {
    candidates = events.filter(
      (ev) =>
        ev.chapter === currentChapter &&
        !state.completedEventIds.includes(ev.code) &&
        currentYear >= ev.periodStartYear &&
        currentYear <= ev.periodEndYear &&
        ev.prerequisites.every((p) => state.completedEventIds.includes(p))
    );
  }

  // 4. Fallback: allow nearest future chapter event if current chapter exhausted
  if (candidates.length === 0) {
    candidates = events.filter(
      (ev) =>
        ev.chapter >= currentChapter &&
        !state.completedEventIds.includes(ev.code) &&
        currentYear >= ev.periodStartYear &&
        currentYear <= ev.periodEndYear &&
        ev.prerequisites.every((p) => state.completedEventIds.includes(p))
    );
  }

  if (candidates.length === 0) return null;

  // Weighted deterministic selection: prefer events matching active flags/tags & current chapter
  const rng = createSeededRng(seed, stepIndex);
  const scored = candidates.map((ev) => {
    let weight = ev.chapter === currentChapter ? 3 : 1;
    if (ev.prerequisites.length > 0) weight += 4; // Reward butterfly chains
    if (ev.tags.some((t) => state.flags[`boost_${t}`] || state.flags[t])) {
      weight += 3;
    }
    if (ev.locationConstraints?.settlementTypes?.includes(ctx.settlementType)) {
      weight += 2;
    }
    return { ev, weight };
  });

  const totalWeight = scored.reduce((sum, item) => sum + item.weight, 0);
  let pick = rng() * totalWeight;
  for (const item of scored) {
    pick -= item.weight;
    if (pick <= 0) return item.ev;
  }
  return scored[scored.length - 1].ev;
}

export interface ChoiceApplicationResult {
  nextState: SimulationStateSnapshot;
  nextAge: number;
  nextYear: number;
  nextChapter: number;
  nextLocation: string;
  appliedAttributeDeltas: Partial<LifeAttributes>;
  triggeredPendingEffects: PendingEffectRecord[];
  newPendingEffects: PendingEffectRecord[];
  butterflyReasonEn: string | null;
  butterflyReasonBn: string | null;
  milestone:
    | {
        category: string;
        titleEn: string;
        titleBn: string;
        summaryEn: string;
        summaryBn: string;
      }
    | null;
  relationshipDelta:
    | {
        name: string;
        role: "FAMILY" | "FRIEND" | "MENTOR" | "PARTNER" | "COLLEAGUE" | "COMMUNITY";
        closenessDelta: number;
        notesEn?: string;
        notesBn?: string;
      }
    | null;
  followUpEventCode: string | null;
  isTurningPoint: boolean;
}

export function applyChoiceToState(
  event: StoryEvent,
  choiceId: string,
  currentState: SimulationStateSnapshot,
  activePendingEffects: PendingEffectRecord[],
  currentAge: number,
  birthYear: number,
  currentLocation: string,
  seed: string,
  stepIndex: number
): ChoiceApplicationResult {
  const choice = event.choices.find((c) => c.id === choiceId);
  if (!choice) {
    throw new Error(`Invalid choice '${choiceId}' for event '${event.code}'`);
  }

  const rng = createSeededRng(seed, stepIndex * 31 + 7);
  const variance = event.uncertaintyModel?.variance ?? 0;

  const nextAttributes: LifeAttributes = { ...currentState.attributes };
  const appliedAttributeDeltas: Partial<LifeAttributes> = {};

  for (const key of ATTRIBUTE_KEYS) {
    const baseDelta = choice.attributeDeltas[key];
    if (typeof baseDelta === "number" && baseDelta !== 0) {
      const jitter = variance > 0 ? Math.round((rng() * 2 - 1) * variance) : 0;
      const totalDelta = baseDelta + jitter;
      nextAttributes[key] = clampAttribute(nextAttributes[key] + totalDelta);
      appliedAttributeDeltas[key] = totalDelta;
    }
  }

  let monthlyIncomeBdt = currentState.monthlyIncomeBdt;
  let monthlyExpenseBdt = currentState.monthlyExpenseBdt;
  let savingsBdt = currentState.savingsBdt;

  const ageStep = choice.ageStep ?? 1;
  const nextAge = Math.min(90, currentAge + ageStep);
  const nextYear = birthYear + nextAge;
  const nextChapter = getChapterForAge(nextAge);

  // Annual savings accumulation during adult years
  if (currentAge >= 18 && monthlyIncomeBdt > 0) {
    const netMonthly = monthlyIncomeBdt - monthlyExpenseBdt;
    savingsBdt = Math.max(0, savingsBdt + netMonthly * 12 * ageStep);
  }

  if (choice.financialDelta) {
    if (typeof choice.financialDelta.monthlyIncomeBdt === "number") {
      monthlyIncomeBdt = Math.max(0, monthlyIncomeBdt + choice.financialDelta.monthlyIncomeBdt);
    }
    if (typeof choice.financialDelta.monthlyExpenseBdt === "number") {
      monthlyExpenseBdt = Math.max(0, monthlyExpenseBdt + choice.financialDelta.monthlyExpenseBdt);
    }
    if (typeof choice.financialDelta.savingsBdt === "number") {
      savingsBdt = Math.max(0, savingsBdt + choice.financialDelta.savingsBdt);
    }
  }

  const nextSkills = Array.from(new Set([...currentState.skills, ...choice.addSkills]));
  const nextFlags: Record<string, boolean | string | number> = {
    ...currentState.flags,
    ...choice.setFlags,
  };

  // Trigger due butterfly pending effects!
  const triggeredPendingEffects: PendingEffectRecord[] = [];
  const reasonsEn: string[] = [];
  const reasonsBn: string[] = [];

  for (const pending of activePendingEffects) {
    if (pending.status !== "PENDING") continue;
    if (pending.triggerAge <= nextAge) {
      triggeredPendingEffects.push({ ...pending, status: "TRIGGERED" });
      reasonsEn.push(pending.reasonEn);
      reasonsBn.push(pending.reasonBn);

      if (pending.payload.attributeDeltas) {
        for (const [k, d] of Object.entries(pending.payload.attributeDeltas)) {
          if (typeof d === "number") {
            const attr = k as AttributeKey;
            nextAttributes[attr] = clampAttribute(nextAttributes[attr] + d);
            appliedAttributeDeltas[attr] = (appliedAttributeDeltas[attr] ?? 0) + d;
          }
        }
      }
      if (pending.payload.financialDelta) {
        monthlyIncomeBdt = Math.max(
          0,
          monthlyIncomeBdt + (pending.payload.financialDelta.monthlyIncomeBdt ?? 0)
        );
        monthlyExpenseBdt = Math.max(
          0,
          monthlyExpenseBdt + (pending.payload.financialDelta.monthlyExpenseBdt ?? 0)
        );
        savingsBdt = Math.max(0, savingsBdt + (pending.payload.financialDelta.savingsBdt ?? 0));
      }
      if (pending.payload.setFlag) {
        nextFlags[pending.payload.setFlag] = true;
      }
      if (pending.payload.addSkill && !nextSkills.includes(pending.payload.addSkill)) {
        nextSkills.push(pending.payload.addSkill);
      }
    }
  }

  // Schedule new butterfly delayed effects from this choice
  const newPendingEffects: PendingEffectRecord[] = (choice.delayedEffects ?? []).map((de) => ({
    triggerAge: Math.min(90, currentAge + de.triggerInYears),
    triggerChapter: getChapterForAge(Math.min(90, currentAge + de.triggerInYears)),
    triggerTag: de.triggerTag ?? null,
    effectType: de.effectType,
    payload: {
      attributeDeltas: de.attributeDeltas,
      financialDelta: de.financialDelta,
      setFlag: de.setFlag,
      addSkill: de.addSkill,
    },
    reasonEn: de.reasonEn,
    reasonBn: de.reasonBn,
    status: "PENDING",
  }));

  const nextCompleted = Array.from(new Set([...currentState.completedEventIds, event.code]));
  const nextChoices = { ...currentState.chosenEventChoices, [event.code]: choice.id };

  return {
    nextState: {
      attributes: nextAttributes,
      monthlyIncomeBdt,
      monthlyExpenseBdt,
      savingsBdt,
      skills: nextSkills,
      flags: nextFlags,
      completedEventIds: nextCompleted,
      chosenEventChoices: nextChoices,
    },
    nextAge,
    nextYear,
    nextChapter,
    nextLocation: choice.locationChange || currentLocation,
    appliedAttributeDeltas,
    triggeredPendingEffects,
    newPendingEffects,
    butterflyReasonEn: reasonsEn.length > 0 ? reasonsEn.join(" ") : null,
    butterflyReasonBn: reasonsBn.length > 0 ? reasonsBn.join(" ") : null,
    milestone: choice.milestone ?? null,
    relationshipDelta: choice.relationshipDelta ?? null,
    followUpEventCode: choice.followUpEventCode ?? null,
    isTurningPoint: choice.isTurningPoint,
  };
}

/**
 * Generates an optional fictional narrative archetype based on journey themes.
 * Never a real personality diagnosis or worth score.
 */
export function computeArchetype(
  state: SimulationStateSnapshot,
  turningPointCount: number
): ArchetypeDefinition {
  const a = state.attributes;
  if (a.technicalExperience >= 65 && a.careerExperience >= 50) {
    return LIFE_ARCHETYPES.find((x) => x.key === "builder")!;
  }
  if (a.creativeDevelopment >= 65) {
    return LIFE_ARCHETYPES.find((x) => x.key === "artist")!;
  }
  if (a.familyResponsibilities >= 65 && a.socialConnections >= 55) {
    return LIFE_ARCHETYPES.find((x) => x.key === "guardian")!;
  }
  if (a.personalFreedom >= 72 && state.flags["moved_abroad"]) {
    return LIFE_ARCHETYPES.find((x) => x.key === "explorer")!;
  }
  if (a.educationExperience >= 68) {
    return LIFE_ARCHETYPES.find((x) => x.key === "thinker")!;
  }
  if (state.flags["started_business"] || a.careerExperience >= 68) {
    return LIFE_ARCHETYPES.find((x) => x.key === "visionary")!;
  }
  if (turningPointCount >= 4 && a.personalFreedom >= 60) {
    return LIFE_ARCHETYPES.find((x) => x.key === "rebel")!;
  }
  if (a.personalSatisfaction >= 70 && a.availableTime >= 55) {
    return LIFE_ARCHETYPES.find((x) => x.key === "quiet_achiever")!;
  }
  if (a.socialConnections >= 65) {
    return LIFE_ARCHETYPES.find((x) => x.key === "storyteller")!;
  }
  if (state.skills.length >= 6) {
    return LIFE_ARCHETYPES.find((x) => x.key === "curious_mind")!;
  }
  return LIFE_ARCHETYPES.find((x) => x.key === "dreamer")!;
}

/**
 * Customizable What-If Simulation Laboratory (Bangladeshi Taka assumptions with uncertainty ranges).
 * Explicitly fictional modeling — never financial advice or guaranteed income.
 */
export interface LabScenarioInput {
  category:
    | "job_vs_business"
    | "higher_studies_vs_job"
    | "stay_bd_vs_abroad"
    | "early_skill"
    | "time_allocation"
    | "career_switch";
  horizonYears: number;
  startingMonthlyIncomeBdt: number;
  monthlyExpenseBdt: number;
  initialSavingsBdt: number;
  weeklySkillHours: number;
  familySupportHours: number;
  riskTolerance: "cautious" | "balanced" | "bold";
}

export interface LabYearlyPoint {
  yearOffset: number;
  pathALowBdt: number;
  pathAMedianBdt: number;
  pathAHighBdt: number;
  pathBLowBdt: number;
  pathBMedianBdt: number;
  pathBHighBdt: number;
  pathAFreeHoursWeek: number;
  pathBFreeHoursWeek: number;
}

export interface LabSimulationResult {
  pathALabelEn: string;
  pathALabelBn: string;
  pathBLabelEn: string;
  pathBLabelBn: string;
  points: LabYearlyPoint[];
  assumptionsEn: string[];
  assumptionsBn: string[];
  disclaimerEn: string;
  disclaimerBn: string;
}

export function runSimulationLab(input: LabScenarioInput): LabSimulationResult {
  const years = Math.max(1, Math.min(25, Math.round(input.horizonYears)));
  const riskSpread = input.riskTolerance === "bold" ? 0.35 : input.riskTolerance === "cautious" ? 0.14 : 0.24;

  const presets: Record<
    LabScenarioInput["category"],
    {
      aEn: string;
      aBn: string;
      bEn: string;
      bBn: string;
      aGrowth: number;
      bGrowth: number;
      bDipYears: number;
      bVolatility: number;
      aFreeHrs: number;
      bFreeHrs: number;
    }
  > = {
    job_vs_business: {
      aEn: "Steady Employment in Bangladesh",
      aBn: "বাংলাদেশে স্থিতিশীল চাকরি",
      bEn: "Independent Business / Venture",
      bBn: "নিজস্ব ব্যবসা বা উদ্যোগ",
      aGrowth: 0.08,
      bGrowth: 0.15,
      bDipYears: 2,
      bVolatility: 1.5,
      aFreeHrs: 32,
      bFreeHrs: 20,
    },
    higher_studies_vs_job: {
      aEn: "Immediate Employment",
      aBn: "স্নাতকের পরই চাকরি",
      bEn: "Higher Studies First",
      bBn: "উচ্চশিক্ষা ও গবেষণা",
      aGrowth: 0.075,
      bGrowth: 0.125,
      bDipYears: 2,
      bVolatility: 1.1,
      aFreeHrs: 30,
      bFreeHrs: 26,
    },
    stay_bd_vs_abroad: {
      aEn: "Build Roots in Bangladesh",
      aBn: "বাংলাদেশেই ক্যারিয়ার ও পরিবার",
      bEn: "Relocate Abroad (Converted BDT)",
      bBn: "বিদেশে পাড়ি জমানো (টাকায় আনুমানিক)",
      aGrowth: 0.09,
      bGrowth: 0.14,
      bDipYears: 1,
      bVolatility: 1.35,
      aFreeHrs: 34,
      bFreeHrs: 24,
    },
    early_skill: {
      aEn: "Conventional Study Pace",
      aBn: "প্রচলিত পড়াশোনার গতি",
      bEn: "Dedicated Early Skill Compounding",
      bBn: "আগেভাগে দক্ষতা চর্চা",
      aGrowth: 0.07,
      bGrowth: 0.13,
      bDipYears: 1,
      bVolatility: 1.0,
      aFreeHrs: 36,
      bFreeHrs: 25,
    },
    time_allocation: {
      aEn: "Family & Balance Priority",
      aBn: "পরিবার ও মানসিক স্বস্তিকে অগ্রাধিকার",
      bEn: "High-Intensity Career Sprint",
      bBn: "উচ্চ-গতির ক্যারিয়ার ফোকাস",
      aGrowth: 0.065,
      bGrowth: 0.115,
      bDipYears: 0,
      bVolatility: 1.15,
      aFreeHrs: 42,
      bFreeHrs: 18,
    },
    career_switch: {
      aEn: "Continue Current Track",
      aBn: "বর্তমান পেশায় এগিয়ে যাওয়া",
      bEn: "Mid-Course Career Transition",
      bBn: "নতুন পেশায় পরিবর্তন",
      aGrowth: 0.07,
      bGrowth: 0.12,
      bDipYears: 2,
      bVolatility: 1.25,
      aFreeHrs: 32,
      bFreeHrs: 24,
    },
  };

  const cfg = presets[input.category];
  const skillBoost = Math.min(0.05, input.weeklySkillHours * 0.0025);
  const points: LabYearlyPoint[] = [];

  let savA = input.initialSavingsBdt;
  let savB = input.initialSavingsBdt;
  let incA = input.startingMonthlyIncomeBdt;
  let incB = input.startingMonthlyIncomeBdt;

  for (let y = 1; y <= years; y++) {
    incA = Math.round(incA * (1 + cfg.aGrowth));
    if (y <= cfg.bDipYears) {
      incB = Math.round(incB * 0.85);
    } else {
      incB = Math.round(incB * (1 + cfg.bGrowth + skillBoost));
    }

    const expY = Math.round(input.monthlyExpenseBdt * Math.pow(1.055, y - 1));
    savA = Math.max(0, savA + (incA - expY) * 12);
    savB = Math.max(0, savB + (incB - expY) * 12);

    const spreadA = Math.round(savA * (riskSpread * 0.6));
    const spreadB = Math.round(savB * (riskSpread * cfg.bVolatility));

    points.push({
      yearOffset: y,
      pathALowBdt: Math.max(0, savA - spreadA),
      pathAMedianBdt: savA,
      pathAHighBdt: savA + spreadA,
      pathBLowBdt: Math.max(0, savB - spreadB),
      pathBMedianBdt: savB,
      pathBHighBdt: savB + spreadB,
      pathAFreeHoursWeek: Math.max(8, cfg.aFreeHrs - Math.round(input.familySupportHours * 0.3)),
      pathBFreeHoursWeek: Math.max(6, cfg.bFreeHrs - Math.round(input.weeklySkillHours * 0.4) - Math.round(input.familySupportHours * 0.3)),
    });
  }

  return {
    pathALabelEn: cfg.aEn,
    pathALabelBn: cfg.aBn,
    pathBLabelEn: cfg.bEn,
    pathBLabelBn: cfg.bBn,
    points,
    assumptionsEn: [
      `Assumes ~5.5% annual living expense inflation from ৳${input.monthlyExpenseBdt.toLocaleString("en-IN")}/month.`,
      `Skill practice of ${input.weeklySkillHours} hrs/week models a fictional compounding boost after initial ramp-up.`,
      `Uncertainty bands widen with risk tolerance (${input.riskTolerance}) and do not include unforeseen real-world shocks.`,
    ],
    assumptionsBn: [
      `প্রতি মাসে ৳${input.monthlyExpenseBdt.toLocaleString("en-IN")} ব্যয়ের ওপর বছরে আনুমানিক ৫.৫% মুদ্রাস্ফীতি ধরা হয়েছে।`,
      `সপ্তাহে ${input.weeklySkillHours} ঘণ্টা দক্ষতা চর্চাকে প্রাথমিক সময়ের পর কাল্পনিক প্রবৃদ্ধি হিসেবে দেখানো হয়েছে।`,
      `অনিশ্চয়তার পরিসর ঝুঁকির মাত্রার ওপর নির্ভরশীল এবং বাস্তব জীবনের অপ্রত্যাশিত ঘটনা এতে ধরা হয়নি।`,
    ],
    disclaimerEn:
      "Fictional scenario model only. These BDT ranges are illustrative assumptions, not financial forecasts or guaranteed income.",
    disclaimerBn:
      "এটি কেবল একটি কাল্পনিক দৃশ্যকল্প মডেল। টাকার এই হিসাব আনুমানিক ধারণা মাত্র—কোনো আর্থিক পূর্বাভাস বা নিশ্চিত আয়ের গ্যারান্টি নয়।",
  };
}

export function generateSecondChanceActions(
  turningPoints: Array<{ eventTitleEn: string; eventTitleBn: string; choiceLabelEn?: string | null; choiceLabelBn?: string | null }>,
  locale: "en" | "bn"
): Array<{ title: string; step: string }> {
  if (locale === "bn") {
    const base = [
      {
        title: "পুরোনো আগ্রহকে ১৫ মিনিট ফিরিয়ে দিন",
        step: "যে শখ বা দক্ষতা ছোটবেলায় ছেড়ে দিয়েছিলেন, এ সপ্তাহে প্রতিদিন মাত্র ১৫ মিনিট সেটি আবার শুরু করুন।",
      },
      {
        title: "একজন হারানো বন্ধু বা শিক্ষকের খোঁজ নিন",
        step: "কোনো বড় উপলক্ষের অপেক্ষা না করে পুরোনো কোনো প্রিয় মানুষকে একটি ছোট বার্তা পাঠান।",
      },
      {
        title: "ছোট্ট একটি পরীক্ষামূলক প্রজেক্ট বানান",
        step: "বড় ঝুঁকি না নিয়েই সাপ্তাহিক ছুটির দিনে আপনার পছন্দের বিকল্প পেশার একটি ক্ষুদ্র অংশ চর্চা করুন।",
      },
    ];
    if (turningPoints[0]) {
      base.unshift({
        title: `"${turningPoints[0].eventTitleBn}" থেকে আজকের অনুপ্রেরণা`,
        step: "অতীত বদলানো যায় না, কিন্তু সেই সিদ্ধান্তের পেছনের স্বপ্নটির একটি ক্ষুদ্র রূপ আজকের জীবনেও যোগ করা সম্ভব।",
      });
    }
    return base;
  }
  const base = [
    {
      title: "Reclaim 15 Minutes for an Old Curiosity",
      step: "Pick one skill or creative habit you paused years ago and spend 15 pressure-free minutes with it this week.",
    },
    {
      title: "Reconnect with a Mentor or Old Friend",
      step: "Send one sincere message to someone from an earlier chapter without waiting for a formal occasion.",
    },
    {
      title: "Run a Low-Stakes Weekend Experiment",
      step: "Test a small piece of an alternate path on weekends before making any sweeping life change.",
    },
  ];
  if (turningPoints[0]) {
    base.unshift({
      title: `Carry the Spirit of "${turningPoints[0].eventTitleEn}" Forward`,
      step: "You cannot edit yesterday, yet you can still bring the core value behind that crossroads into this season of your real life.",
    });
  }
  return base;
}
