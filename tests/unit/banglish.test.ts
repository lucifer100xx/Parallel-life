import { describe, expect, it } from "vitest";
import {
  detectInputLanguage,
  extractAgeFromText,
  parseBanglishInput,
  validateCustomDecisionSafety,
} from "@/domain/nlu/banglish";
import { buildAgeSchedule, buildPersonalizedOpeningScene } from "@/lib/story-director";

describe("Automatic Banglish & Multilingual Understanding", () => {
  it("detects Bengali, English, Banglish, and mixed inputs accurately", () => {
    expect(detectInputLanguage("Choto belay grame boro hoici")).toBe("banglish");
    expect(detectInputLanguage("আমি ঢাকায় বড় হয়েছি")).toBe("bn");
    expect(detectInputLanguage("I grew up in Sylhet")).toBe("en");
    expect(detectInputLanguage("আমি coding শিখতে চাই")).toBe("mixed");
  });

  it("extracts age from English, Bengali digits, and Banglish sentences", () => {
    expect(extractAgeFromText("23")).toBe(23);
    expect(extractAgeFromText("ami 23 bochor")).toBe(23);
    expect(extractAgeFromText("আমার বয়স ২৫ বছর")).toBe(25);
  });

  it("understands canonical Banglish examples cleanly", () => {
    const up = parseBanglishInput("upbringing", "Choto belay grame boro hoici");
    expect(up.settlementType).toBe("VILLAGE");
    expect(up.needsClarification).toBe(false);
    expect(up.normalizedMeaningEn.toLowerCase()).toContain("village");

    const dream = parseBanglishInput("dream", "Amar iccha chilo pilot hoite");
    expect(dream.inferredTags).toContain("pilot");
    expect(dream.needsClarification).toBe(false);

    const alt = parseBanglishInput("alternate_decision", "Age theke coding sikha uchit chilo");
    expect(alt.inferredTags).toContain("programming");
    expect(alt.normalizedMeaningEn.toLowerCase()).toContain("earlier");
    expect(alt.needsClarification).toBe(false);
  });

  it("asks a polite clarification question when custom input is genuinely ambiguous", () => {
    const unclear = parseBanglishInput("custom_choice", "hmm");
    expect(unclear.needsClarification).toBe(true);
    expect(unclear.clarificationQuestionEn).toBeTruthy();
    expect(unclear.clarificationQuestionBn).toBeTruthy();
    expect(unclear.clarificationQuestionBanglish).toBeTruthy();
  });

  it("validates custom decision safety and blocks harmful inputs", () => {
    expect(validateCustomDecisionSafety("Age theke coding sikhbo").safe).toBe(true);
    expect(validateCustomDecisionSafety("a").safe).toBe(false);
    expect(validateCustomDecisionSafety("how to suicide").safe).toBe(false);
  });

  it("generates personalized Pranto village/pilot/coding opening scene and meaningful age jumps", () => {
    const schedule = buildAgeSchedule("REWRITE_PAST", 23);
    expect(schedule.length).toBeGreaterThanOrEqual(10);
    expect(schedule[1]).toBeGreaterThan(schedule[0]);

    const opening = buildPersonalizedOpeningScene("Pranto", 2003, "Bogura, Bangladesh", {
      beatIndex: 0,
      totalBeats: schedule.length,
      storyOutputLanguage: "en",
      upbringingText: "Grew up in a Bangladeshi village",
      childhoodDream: "becoming a pilot in aviation",
      currentActivity: "University student",
      alternateDesire: "Explore learning programming earlier",
      ageSchedule: schedule,
      importantFacts: [],
      narrativeSummary: "",
      inferredTags: ["pilot", "programming"],
    });

    expect(opening.titleEn.toLowerCase()).toContain("wings");
    expect(opening.choices.length).toBe(4);
    expect(opening.narrativeBn).toContain("Pranto");
  });
});
