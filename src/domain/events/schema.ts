import { z } from "zod";

export const ATTRIBUTE_KEYS = [
  "educationExperience",
  "technicalExperience",
  "creativeDevelopment",
  "careerExperience",
  "financialResources",
  "availableTime",
  "socialConnections",
  "familyResponsibilities",
  "personalFreedom",
  "personalSatisfaction",
] as const;

export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number];

export const CHAPTER_DEFINITIONS = [
  { chapter: 1, key: "early_childhood", minAge: 0, maxAge: 5, titleEn: "Early Childhood", titleBn: "শৈশবের সূচনা", illustrationKey: "chapter-childhood" },
  { chapter: 2, key: "primary_school", minAge: 6, maxAge: 10, titleEn: "Primary School", titleBn: "প্রাথমিক বিদ্যালয়", illustrationKey: "chapter-primary" },
  { chapter: 3, key: "school_life", minAge: 11, maxAge: 16, titleEn: "School Life", titleBn: "স্কুল জীবন", illustrationKey: "chapter-school" },
  { chapter: 4, key: "college_life", minAge: 17, maxAge: 19, titleEn: "College Life", titleBn: "কলেজ জীবন", illustrationKey: "chapter-college" },
  { chapter: 5, key: "university_youth", minAge: 20, maxAge: 24, titleEn: "University & Young Adulthood", titleBn: "বিশ্ববিদ্যালয় ও তারুণ্য", illustrationKey: "chapter-university" },
  { chapter: 6, key: "career_adult", minAge: 25, maxAge: 35, titleEn: "Career & Adult Life", titleBn: "কর্মজীবন ও প্রাপ্তবয়স্কতা", illustrationKey: "chapter-career" },
  { chapter: 7, key: "midlife", minAge: 36, maxAge: 59, titleEn: "Midlife", titleBn: "মধ্যবয়স", illustrationKey: "chapter-midlife" },
  { chapter: 8, key: "retirement_legacy", minAge: 60, maxAge: 95, titleEn: "Retirement & Legacy", titleBn: "অবসর ও উত্তরাধিকার", illustrationKey: "chapter-legacy" },
] as const;

export const ILLUSTRATION_PATHS: Record<string, string> = {
  "hero-crossroads": "/images/art/hero-crossroads.jpg",
  "chapter-childhood": "/images/art/chapter-childhood.jpg",
  "chapter-primary": "/images/art/chapter-primary.jpg",
  "chapter-school": "/images/art/chapter-school.jpg",
  "chapter-college": "/images/art/chapter-college.jpg",
  "chapter-university": "/images/art/chapter-university.jpg",
  "chapter-career": "/images/art/chapter-career.jpg",
  "chapter-midlife": "/images/art/chapter-midlife.jpg",
  "chapter-legacy": "/images/art/chapter-legacy.jpg",
  "mode-abroad": "/images/art/mode-abroad.jpg",
  "mode-memories": "/images/art/mode-memories.jpg",
};

export const BANGLADESH_DIVISIONS: Record<string, string[]> = {
  Dhaka: ["Dhaka", "Gazipur", "Narayanganj", "Tangail", "Manikganj", "Faridpur", "Narsingdi", "Kishoreganj", "Munshiganj"],
  Chattogram: ["Chattogram", "Cox's Bazar", "Cumilla", "Noakhali", "Feni", "Brahmanbaria", "Rangamati", "Chandpur"],
  Rajshahi: ["Rajshahi", "Bogura", "Pabna", "Sirajganj", "Natore", "Naogaon", "Chapainawabganj"],
  Khulna: ["Khulna", "Jashore", "Kushtia", "Satkhira", "Bagerhat", "Jhenaidah"],
  Sylhet: ["Sylhet", "Moulvibazar", "Habiganj", "Sunamganj"],
  Barishal: ["Barishal", "Patuakhali", "Bhola", "Pirojpur", "Jhalokati", "Barguna"],
  Rangpur: ["Rangpur", "Dinajpur", "Gaibandha", "Kurigram", "Nilphamari", "Thakurgaon"],
  Mymensingh: ["Mymensingh", "Jamalpur", "Netrokona", "Sherpur"],
};

export const DelayedEffectSchema = z.object({
  triggerInYears: z.number().int().min(1).max(30),
  triggerTag: z.string().min(1).optional(),
  effectType: z.enum(["attribute_delta", "unlock_flag", "financial_delta", "opportunity_boost"]),
  attributeDeltas: z.record(z.enum(ATTRIBUTE_KEYS), z.number().int().min(-30).max(30)).optional(),
  financialDelta: z
    .object({
      monthlyIncomeBdt: z.number().int().optional(),
      monthlyExpenseBdt: z.number().int().optional(),
      savingsBdt: z.number().int().optional(),
    })
    .optional(),
  setFlag: z.string().optional(),
  addSkill: z.string().optional(),
  reasonEn: z.string().min(5),
  reasonBn: z.string().min(5),
});

export const EventChoiceSchema = z.object({
  id: z.string().min(1).max(60),
  labelEn: z.string().min(2).max(200),
  labelBn: z.string().min(2).max(240),
  outcomeEn: z.string().min(10).max(800),
  outcomeBn: z.string().min(10).max(900),
  attributeDeltas: z.record(z.enum(ATTRIBUTE_KEYS), z.number().int().min(-30).max(30)).default({}),
  financialDelta: z
    .object({
      monthlyIncomeBdt: z.number().int().optional(),
      monthlyExpenseBdt: z.number().int().optional(),
      savingsBdt: z.number().int().optional(),
    })
    .optional(),
  addSkills: z.array(z.string()).default([]),
  setFlags: z.record(z.string(), z.union([z.boolean(), z.string(), z.number()])).default({}),
  locationChange: z.string().optional(),
  ageStep: z.number().int().min(1).max(5).default(1),
  isTurningPoint: z.boolean().default(false),
  milestone: z
    .object({
      category: z.string(),
      titleEn: z.string().min(2),
      titleBn: z.string().min(2),
      summaryEn: z.string().min(5),
      summaryBn: z.string().min(5),
    })
    .optional(),
  relationshipDelta: z
    .object({
      name: z.string().min(1),
      role: z.enum(["FAMILY", "FRIEND", "MENTOR", "PARTNER", "COLLEAGUE", "COMMUNITY"]),
      closenessDelta: z.number().int().min(-40).max(40),
      notesEn: z.string().optional(),
      notesBn: z.string().optional(),
    })
    .optional(),
  delayedEffects: z.array(DelayedEffectSchema).default([]),
  followUpEventCode: z.string().optional(),
});

export const StoryEventSchema = z.object({
  code: z.string().regex(/^[a-z0-9_]+$/),
  chapter: z.number().int().min(1).max(8),
  minAge: z.number().int().min(0).max(95),
  maxAge: z.number().int().min(0).max(100),
  periodStartYear: z.number().int().min(1940).max(2065).default(1960),
  periodEndYear: z.number().int().min(1940).max(2075).default(2065),
  category: z.enum([
    "childhood",
    "education",
    "campus",
    "career",
    "culture",
    "challenge",
    "relationship",
    "milestone",
    "family",
    "reflection",
  ]),
  emotionalTone: z.enum([
    "nostalgic",
    "hopeful",
    "tense",
    "reflective",
    "celebratory",
    "bittersweet",
    "inspiring",
  ]),
  illustrationKey: z.string().min(1),
  titleEn: z.string().min(3).max(180),
  titleBn: z.string().min(3).max(220),
  descriptionEn: z.string().min(15).max(1200),
  descriptionBn: z.string().min(15).max(1400),
  locationConstraints: z
    .object({
      settlementTypes: z.array(z.enum(["VILLAGE", "TOWN", "CITY"])).optional(),
      divisions: z.array(z.string()).optional(),
      country: z.string().optional(),
    })
    .default({}),
  eligibilityConditions: z
    .object({
      minAttributes: z.record(z.enum(ATTRIBUTE_KEYS), z.number()).optional(),
      maxAttributes: z.record(z.enum(ATTRIBUTE_KEYS), z.number()).optional(),
      requiredFlags: z.array(z.string()).optional(),
      excludedFlags: z.array(z.string()).optional(),
      requiredSkills: z.array(z.string()).optional(),
      modes: z.array(z.enum(["REWRITE_PAST", "SIMULATE_FUTURE", "NEW_LIFE", "PARALLEL_UNIVERSE"])).optional(),
    })
    .default({}),
  prerequisites: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  choices: z.array(EventChoiceSchema).min(2).max(5),
  uncertaintyModel: z
    .object({
      variance: z.number().min(0).max(10),
    })
    .optional(),
});

export type StoryEvent = z.infer<typeof StoryEventSchema>;
export type EventChoice = z.infer<typeof EventChoiceSchema>;
export type DelayedEffect = z.infer<typeof DelayedEffectSchema>;

export interface EventValidationIssue {
  code: string;
  severity: "error" | "warning";
  message: string;
}

export function validateEventCatalog(events: unknown[]): {
  valid: boolean;
  totalEvents: number;
  chapterCounts: Record<number, number>;
  errors: EventValidationIssue[];
  warnings: EventValidationIssue[];
} {
  const errors: EventValidationIssue[] = [];
  const warnings: EventValidationIssue[] = [];
  const seenCodes = new Set<string>();
  const parsedEvents: StoryEvent[] = [];
  const chapterCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };

  for (let i = 0; i < events.length; i++) {
    const res = StoryEventSchema.safeParse(events[i]);
    if (!res.success) {
      const rawCode =
        typeof events[i] === "object" && events[i] !== null && "code" in (events[i] as Record<string, unknown>)
          ? String((events[i] as Record<string, unknown>).code)
          : `index_${i}`;
      errors.push({
        code: rawCode,
        severity: "error",
        message: `Schema validation failed: ${res.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join("; ")}`,
      });
      continue;
    }

    const ev = res.data;
    if (seenCodes.has(ev.code)) {
      errors.push({ code: ev.code, severity: "error", message: "Duplicate event code ID" });
      continue;
    }
    seenCodes.add(ev.code);
    parsedEvents.push(ev);
    chapterCounts[ev.chapter] = (chapterCounts[ev.chapter] || 0) + 1;

    if (ev.minAge > ev.maxAge) {
      errors.push({ code: ev.code, severity: "error", message: `Invalid age range: ${ev.minAge} > ${ev.maxAge}` });
    }
    if (ev.periodStartYear > ev.periodEndYear) {
      errors.push({
        code: ev.code,
        severity: "error",
        message: `Invalid historical period: ${ev.periodStartYear} > ${ev.periodEndYear}`,
      });
    }
    if (!ILLUSTRATION_PATHS[ev.illustrationKey]) {
      warnings.push({
        code: ev.code,
        severity: "warning",
        message: `Unknown illustrationKey '${ev.illustrationKey}'`,
      });
    }

    const choiceIds = new Set<string>();
    for (const c of ev.choices) {
      if (choiceIds.has(c.id)) {
        errors.push({ code: ev.code, severity: "error", message: `Duplicate choice id '${c.id}'` });
      }
      choiceIds.add(c.id);
    }
  }

  // Validate cross-references (prerequisites, followUps, circular reachability)
  const eventMap = new Map(parsedEvents.map((e) => [e.code, e]));
  for (const ev of parsedEvents) {
    for (const prereq of ev.prerequisites) {
      if (!eventMap.has(prereq)) {
        errors.push({
          code: ev.code,
          severity: "error",
          message: `Missing prerequisite event reference '${prereq}'`,
        });
      } else if (prereq === ev.code) {
        errors.push({
          code: ev.code,
          severity: "error",
          message: "Self-referential prerequisite makes event unreachable",
        });
      }
    }
    for (const c of ev.choices) {
      if (c.followUpEventCode && !eventMap.has(c.followUpEventCode)) {
        errors.push({
          code: ev.code,
          severity: "error",
          message: `Choice '${c.id}' references missing followUpEventCode '${c.followUpEventCode}'`,
        });
      }
    }

    // Cycle detection on prerequisites
    const visited = new Set<string>();
    const stack = [...ev.prerequisites];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (curr === ev.code) {
        errors.push({
          code: ev.code,
          severity: "error",
          message: "Circular prerequisite chain makes event unreachable",
        });
        break;
      }
      if (!visited.has(curr)) {
        visited.add(curr);
        const parent = eventMap.get(curr);
        if (parent) stack.push(...parent.prerequisites);
      }
    }
  }

  return {
    valid: errors.length === 0,
    totalEvents: parsedEvents.length,
    chapterCounts,
    errors,
    warnings,
  };
}
