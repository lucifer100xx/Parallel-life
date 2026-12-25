import { describe, expect, it } from "vitest";
import { ALL_STORY_EVENTS } from "@/domain/events";
import { validateEventCatalog } from "@/domain/events/schema";
import {
  applyChoiceToState,
  computeArchetype,
  createInitialLifeState,
  createSeededRng,
  getChapterForAge,
  isEventEligible,
  runSimulationLab,
  selectNextEvent,
} from "@/domain/simulation/engine";
import { RECAP_TEMPLATES, sanitizeRecapForPublicShare } from "@/domain/recap/templates";
import type { CharacterContext } from "@/domain/simulation/types";

const sampleCtx: CharacterContext = {
  name: "Rafiq",
  birthYear: 2000,
  startingAge: 12,
  mode: "NEW_LIFE",
  settlementType: "TOWN",
  division: "Rajshahi",
  district: "Bogura",
  country: "Bangladesh",
  financialResources: "moderate",
  familySupport: "warm",
  responsibilities: "balanced",
  interests: ["programming", "cricket"],
  dreams: ["software_engineering"],
};

describe("Event Catalog & Schema Validation", () => {
  it("contains at least 300 valid bilingual events across all 8 chapters", () => {
    const report = validateEventCatalog(ALL_STORY_EVENTS);
    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.totalEvents).toBeGreaterThanOrEqual(300);
    for (let ch = 1; ch <= 8; ch++) {
      expect(report.chapterCounts[ch]).toBeGreaterThanOrEqual(30);
    }
  });

  it("detects broken follow-up and duplicate IDs", () => {
    const broken = [
      { ...ALL_STORY_EVENTS[0] },
      { ...ALL_STORY_EVENTS[0] },
    ];
    const report = validateEventCatalog(broken);
    expect(report.valid).toBe(false);
    expect(report.errors.some((e) => e.message.includes("Duplicate"))).toBe(true);
  });
});

describe("Core Simulation & Butterfly Engine", () => {
  it("produces deterministic seeded randomness for identical seeds", () => {
    const rngA = createSeededRng("dhaka-seed-42", 3);
    const rngB = createSeededRng("dhaka-seed-42", 3);
    const seqA = [rngA(), rngA(), rngA(), rngA()];
    const seqB = [rngB(), rngB(), rngB(), rngB()];
    expect(seqA).toEqual(seqB);
  });

  it("maps ages cleanly across all 8 life chapters", () => {
    expect(getChapterForAge(3)).toBe(1);
    expect(getChapterForAge(8)).toBe(2);
    expect(getChapterForAge(14)).toBe(3);
    expect(getChapterForAge(18)).toBe(4);
    expect(getChapterForAge(22)).toBe(5);
    expect(getChapterForAge(29)).toBe(6);
    expect(getChapterForAge(45)).toBe(7);
    expect(getChapterForAge(67)).toBe(8);
  });

  it("prevents modern technology events from appearing in earlier historical periods", () => {
    const state = createInitialLifeState({ ...sampleCtx, birthYear: 1962, startingAge: 14 });
    const modernEvent = ALL_STORY_EVENTS.find((e) => e.periodStartYear >= 2005);
    expect(modernEvent).toBeDefined();
    if (modernEvent) {
      const eligibleIn1976 = isEventEligible(modernEvent, state, sampleCtx, modernEvent.minAge, 1976);
      expect(eligibleIn1976).toBe(false);
    }
  });

  it("applies immediate effects, schedules butterfly delayed effects, and triggers them at future age", () => {
    const state = createInitialLifeState(sampleCtx);
    const eventWithButterfly = ALL_STORY_EVENTS.find((e) =>
      e.choices.some((c) => c.delayedEffects && c.delayedEffects.length > 0)
    );
    expect(eventWithButterfly).toBeDefined();
    if (!eventWithButterfly) return;

    const choice = eventWithButterfly.choices.find((c) => c.delayedEffects.length > 0)!;
    const step1 = applyChoiceToState(
      eventWithButterfly,
      choice.id,
      state,
      [],
      eventWithButterfly.minAge,
      2000,
      "Bogura, Rajshahi, Bangladesh",
      "seed-butterfly",
      1
    );

    expect(step1.newPendingEffects.length).toBeGreaterThan(0);
    expect(step1.nextState.completedEventIds).toContain(eventWithButterfly.code);

    // Advance to the trigger age and verify butterfly effect triggers with explainable reason
    const triggerAge = step1.newPendingEffects[0].triggerAge;
    const nextEv = selectNextEvent(
      ALL_STORY_EVENTS,
      step1.nextState,
      sampleCtx,
      triggerAge,
      2000 + triggerAge,
      "seed-butterfly",
      2
    );
    expect(nextEv).toBeDefined();
    if (!nextEv) return;

    const step2 = applyChoiceToState(
      nextEv,
      nextEv.choices[0].id,
      step1.nextState,
      step1.newPendingEffects,
      triggerAge,
      2000,
      step1.nextLocation,
      "seed-butterfly",
      2
    );

    expect(step2.triggeredPendingEffects.length).toBeGreaterThan(0);
    expect(step2.butterflyReasonEn).toBeTruthy();
    expect(step2.butterflyReasonBn).toBeTruthy();
  });

  it("rejects invalid choice IDs cleanly", () => {
    const state = createInitialLifeState(sampleCtx);
    expect(() =>
      applyChoiceToState(
        ALL_STORY_EVENTS[0],
        "non_existent_choice",
        state,
        [],
        5,
        2000,
        "Dhaka, Bangladesh",
        "seed-err",
        1
      )
    ).toThrow(/Invalid choice/);
  });

  it("computes an optional narrative archetype and models BDT lab uncertainty bands", () => {
    const state = createInitialLifeState(sampleCtx);
    const arch = computeArchetype(state, 2);
    expect(arch.titleEn).toBeTruthy();
    expect(arch.titleBn).toBeTruthy();

    const lab = runSimulationLab({
      category: "job_vs_business",
      horizonYears: 10,
      startingMonthlyIncomeBdt: 50000,
      monthlyExpenseBdt: 30000,
      initialSavingsBdt: 100000,
      weeklySkillHours: 10,
      familySupportHours: 8,
      riskTolerance: "balanced",
    });
    expect(lab.points).toHaveLength(10);
    expect(lab.points[9].pathBHighBdt).toBeGreaterThan(lab.points[9].pathBLowBdt);
    expect(lab.disclaimerEn.toLowerCase()).toContain("fictional");
  });
});

describe("Share Studio Templates & Sanitization", () => {
  it("provides at least 20 distinct original recap templates", () => {
    expect(RECAP_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    const uniqueSlugs = new Set(RECAP_TEMPLATES.map((t) => t.slug));
    expect(uniqueSlugs.size).toBe(RECAP_TEMPLATES.length);
  });

  it("sanitizes public share payload and respects anonymous mode", () => {
    const sanitized = sanitizeRecapForPublicShare({
      characterName: "Real Secret Name",
      hideName: false,
      anonymousMode: true,
      hidePrivateDetails: true,
      universeName: "Dhaka Dream",
      origin: "Secret Street, Dhaka",
      currentAge: 28,
      currentLocation: "Private Apartment, Uttara",
      chaptersCompleted: 5,
      decisionsCount: 14,
      archetypeTitle: "The Builder",
      headline: "My Parallel Life",
      quote: "A quote",
      templateSlug: "my-parallel-life",
      locale: "en",
      milestones: [],
      turningPoints: [],
      reflection: "Reflective fictional summary.",
    });

    expect(sanitized.displayName).not.toContain("Real Secret Name");
    expect(sanitized.origin).toBe("Bangladesh");
    expect(sanitized.currentLocation).toBe("Parallel Horizon");
    expect(JSON.stringify(sanitized)).not.toContain("Secret Street");
  });
});
