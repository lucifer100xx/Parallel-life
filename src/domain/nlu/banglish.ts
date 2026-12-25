import { z } from "zod";
import { BANGLADESH_DIVISIONS } from "@/domain/events/schema";

export type StoryOutputLanguage = "en" | "bn" | "banglish";

export const ParsedIntroContextSchema = z.object({
  detectedInputLanguage: z.enum(["en", "bn", "banglish", "mixed"]),
  name: z.string().min(1).max(80).optional(),
  age: z.number().int().min(5).max(85).optional(),
  settlementType: z.enum(["VILLAGE", "TOWN", "CITY"]).optional(),
  division: z.string().optional(),
  district: z.string().optional(),
  locationLabel: z.string().optional(),
  childhoodDream: z.string().optional(),
  currentActivity: z.string().optional(),
  alternateDecision: z.string().optional(),
  inferredInterests: z.array(z.string()).default([]),
  inferredTags: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1),
  needsClarification: z.boolean().default(false),
  clarificationQuestionEn: z.string().optional(),
  clarificationQuestionBn: z.string().optional(),
  clarificationQuestionBanglish: z.string().optional(),
  normalizedMeaningEn: z.string(),
  normalizedMeaningBn: z.string(),
});

export type ParsedIntroContext = z.infer<typeof ParsedIntroContextSchema>;

const BENGALI_CHAR_RE = /[\u0980-\u09FF]/;
const BENGALI_DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

const BANGLISH_MARKERS = [
  "ami",
  "amar",
  "choto",
  "belay",
  "bela",
  "grame",
  "gram",
  "boro",
  "hoici",
  "hoyechi",
  "hoisi",
  "iccha",
  "ichha",
  "chilo",
  "silo",
  "hoite",
  "hote",
  "sikha",
  "shekha",
  "shika",
  "uchit",
  "korbo",
  "kortesi",
  "korchi",
  "portesi",
  "pori",
  "thaki",
  "bidesh",
  "baire",
  "shopno",
  "sopno",
  "bochor",
  "bosor",
  "jodi",
  "bhalo",
  "valo",
  "chai",
  "chaitam",
  "korte",
  "nije",
  "nijer",
  "byabsha",
  "bebsha",
  "chakri",
  "kortam",
  "hoito",
  "kmn",
  "kemon",
  "suru",
  "shuru",
  "onno",
  "nile",
  "university",
  "varsity",
];

export function normalizeDigits(raw: string): string {
  return raw.replace(/[০-৯]/g, (ch) => BENGALI_DIGITS[ch] ?? ch);
}

export function detectInputLanguage(raw: string): "en" | "bn" | "banglish" | "mixed" {
  const hasBengaliScript = BENGALI_CHAR_RE.test(raw);
  const lower = raw.toLowerCase();
  const words = lower.split(/[^a-z]+/).filter(Boolean);
  const hasLatin = words.length > 0;
  const banglishHits = words.filter((w) => BANGLISH_MARKERS.includes(w)).length;

  if (hasBengaliScript && hasLatin) return "mixed";
  if (hasBengaliScript) return "bn";
  if (banglishHits >= 1) return "banglish";
  return "en";
}

interface ConceptRule {
  id: string;
  labelEn: string;
  labelBn: string;
  interests: string[];
  tags: string[];
  patterns: RegExp[];
}

const DREAM_AND_DECISION_RULES: ConceptRule[] = [
  {
    id: "pilot_aviation",
    labelEn: "becoming a pilot in aviation",
    labelBn: "পাইলট হয়ে আকাশে ওড়া",
    interests: ["aviation", "science", "travel"],
    tags: ["pilot", "aviation", "dream_sky"],
    patterns: [/\bpilot\b/i, /\baviation\b/i, /\bair\s*force\b/i, /\bbiman\b/i, /পাইলট/, /বিমান/],
  },
  {
    id: "programming_coding",
    labelEn: "learning programming and building software",
    labelBn: "প্রোগ্রামিং শেখা ও সফটওয়্যার তৈরি",
    interests: ["programming", "technology"],
    tags: ["programming", "coding", "tech"],
    patterns: [
      /\bcod(e|ing|er)\b/i,
      /\bprogram(m?ing|mer)?\b/i,
      /\bsoftwar(e)?\b/i,
      /\bcomputer\b/i,
      /\bcse\b/i,
      /\btech\b/i,
      /\bapp\b/i,
      /\bweb\s*dev/i,
      /কোডিং/,
      /প্রোগ্রামিং/,
      /কম্পিউটার/,
      /সফটওয়্যার/,
    ],
  },
  {
    id: "doctor_medicine",
    labelEn: "becoming a doctor and serving patients",
    labelBn: "চিকিৎসক হয়ে মানুষের সেবা করা",
    interests: ["medicine", "science", "community"],
    tags: ["doctor", "medical", "healthcare"],
    patterns: [/\bdoctor\b/i, /\bdaktar\b/i, /\bmedical\b/i, /\bmbbs\b/i, /ডাক্তার/, /চিকিৎসক/, /মেডিকেল/],
  },
  {
    id: "engineering",
    labelEn: "pursuing engineering and building things",
    labelBn: "প্রকৌশলী হয়ে নতুন কিছু গড়া",
    interests: ["engineering", "science", "technology"],
    tags: ["engineering", "buet", "builder"],
    patterns: [/\bengineer/i, /\bbuet\b/i, /\bkuet\b/i, /\bruet\b/i, /\bcuet\b/i, /ইঞ্জিনিয়ার/, /প্রকৌশলী/],
  },
  {
    id: "entrepreneurship_business",
    labelEn: "starting an independent business or venture",
    labelBn: "নিজস্ব ব্যবসা বা উদ্যোগ শুরু করা",
    interests: ["business", "leadership"],
    tags: ["business", "startup", "entrepreneur"],
    patterns: [
      /\bbusiness\b/i,
      /\bbebsha\b/i,
      /\bbyabsha\b/i,
      /\bstartup\b/i,
      /\bentrepreneur/i,
      /\buddokta\b/i,
      /ব্যবসা/,
      /উদ্যোক্তা/,
      /স্টার্টআপ/,
    ],
  },
  {
    id: "study_or_move_abroad",
    labelEn: "studying or building a life abroad",
    labelBn: "উচ্চশিক্ষা বা ক্যারিয়ারের জন্য বিদেশে যাওয়া",
    interests: ["travel", "education"],
    tags: ["abroad", "scholarship", "global"],
    patterns: [
      /\babroad\b/i,
      /\bbidesh/i,
      /\bbaire\b/i,
      /\bforeign\b/i,
      /\bielts\b/i,
      /\bscholarship\b/i,
      /\bcanada|uk|london|usa|germany|australia|europe|japan\b/i,
      /বিদেশ/,
      /বাইরে/,
      /স্কলারশিপ/,
    ],
  },
  {
    id: "cricket_sports",
    labelEn: "pursuing cricket or professional sports",
    labelBn: "ক্রিকেট বা খেলাধুলায় এগিয়ে যাওয়া",
    interests: ["cricket", "sports"],
    tags: ["cricket", "sports", "athlete"],
    patterns: [/\bcricket/i, /\bfootball/i, /\bsport/i, /\bkhela/i, /\bplayer\b/i, /ক্রিকেট/, /ফুটবল/, /খেলাধুলা/],
  },
  {
    id: "creative_arts_writing_music",
    labelEn: "following writing, music, film, or visual art",
    labelBn: "লেখালেখি, গান, চলচ্চিত্র বা শিল্পকলার পথ ধরা",
    interests: ["writing", "music", "art"],
    tags: ["creative", "art", "storyteller"],
    patterns: [
      /\bwrit(e|er|ing)\b/i,
      /\blekhok\b/i,
      /\bmusic\b/i,
      /\bgaan\b/i,
      /\bsinger\b/i,
      /\bfilm|movie|cinema|director\b/i,
      /\bart(ist)?\b/i,
      /\bphoto/i,
      /\bdesign/i,
      /লেখক/,
      /গান/,
      /সঙ্গীত/,
      /শিল্পী/,
      /সিনেমা/,
      /ছবি/,
    ],
  },
  {
    id: "freelancing_remote",
    labelEn: "starting freelancing and remote digital work earlier",
    labelBn: "আগেভাগে ফ্রিল্যান্সিং ও রিমোট কাজ শুরু করা",
    interests: ["freelancing", "technology", "business"],
    tags: ["freelancing", "remote", "independent"],
    patterns: [/\bfreelanc/i, /\bremote\b/i, /\bupwork|fiverr\b/i, /ফ্রিল্যান্সিং/, /রিমোট/],
  },
  {
    id: "teaching_research_academia",
    labelEn: "becoming a teacher, scientist, or researcher",
    labelBn: "শিক্ষকতা বা গবেষণার জগতে কাজ করা",
    interests: ["science", "community", "books"],
    tags: ["teacher", "research", "academia"],
    patterns: [/\bteach(er|ing)?\b/i, /\bshikkhok\b/i, /\bscientist\b/i, /\bresearch/i, /\bprofessor\b/i, /শিক্ষক/, /বিজ্ঞানী/, /গবেষণা/],
  },
  {
    id: "bcs_public_service",
    labelEn: "pursuing BCS and public service",
    labelBn: "বিসিএস ও সরকারি সেবায় যুক্ত হওয়া",
    interests: ["leadership", "community"],
    tags: ["bcs", "public_service", "stability"],
    patterns: [/\bbcs\b/i, /\bgovt\b/i, /\bsorkari\b/i, /\bcivil\s*service\b/i, /বিসিএস/, /সরকারি/],
  },
  {
    id: "subject_or_university_change",
    labelEn: "choosing a different subject or university",
    labelBn: "ভিন্ন বিষয় বা বিশ্ববিদ্যালয় বেছে নেওয়া",
    interests: ["education"],
    tags: ["education_pivot", "university", "subject_change"],
    patterns: [
      /\bonno\s+subject/i,
      /\bsubject\b/i,
      /\bscience\b/i,
      /\bcommerce\b/i,
      /\barts|humanities\b/i,
      /\bvarsity|university|college\b/i,
      /\bdu\b/i,
      /বিষয়/,
      /বিশ্ববিদ্যালয়/,
      /কলেজ/,
      /বিজ্ঞান/,
    ],
  },
  {
    id: "stay_with_family_roots",
    labelEn: "staying close to family and hometown roots",
    labelBn: "পরিবার ও শিকড়ের কাছাকাছি থাকা",
    interests: ["community", "family"],
    tags: ["family", "roots", "hometown"],
    patterns: [/\bfamily\b/i, /\bporibar\b/i, /\bma\s*baba\b/i, /\bdesh(e)?\b/i, /পরিবার/, /মা-বাবা/, /দেশে/],
  },
];

const LOCATION_PATTERNS: Array<{
  settlementType: "VILLAGE" | "TOWN" | "CITY";
  patterns: RegExp[];
  labelEn: string;
  labelBn: string;
}> = [
  {
    settlementType: "VILLAGE",
    patterns: [/\bgram(e|er|a)?\b/i, /\bvillage\b/i, /\brural\b/i, /\bcountryside\b/i, /গ্রাম/, /গাঁয়ে/, /পল্লী/],
    labelEn: "a Bangladeshi village",
    labelBn: "বাংলাদেশের একটি গ্রাম",
  },
  {
    settlementType: "TOWN",
    patterns: [/\bmofossol\b/i, /\bmufassil\b/i, /\btown\b/i, /\bjela\s*shohor\b/i, /\bupazila\b/i, /\bsuburb\b/i, /মফস্বল/, /জেলা শহর/, /উপজেলা/],
    labelEn: "a Bangladeshi district town",
    labelBn: "একটি জেলা শহর",
  },
  {
    settlementType: "CITY",
    patterns: [/\bcity\b/i, /\bshohor(e)?\b/i, /\bdhaka\b/i, /\bchittagong|chattogram\b/i, /\bsylhet\b/i, /\bkhulna\b/i, /\brajshahi\b/i, /শহর/, /ঢাকা/, /চট্টগ্রাম/, /সিলেট/],
    labelEn: "a Bangladeshi city",
    labelBn: "একটি বড় শহর",
  },
];

export function findDivisionAndDistrict(text: string): { division?: string; district?: string } {
  const lower = text.toLowerCase();
  const aliases: Record<string, [string, string]> = {
    chittagong: ["Chattogram", "Chattogram"],
    ctg: ["Chattogram", "Chattogram"],
    comilla: ["Chattogram", "Cumilla"],
    bogra: ["Rajshahi", "Bogura"],
    jessore: ["Khulna", "Jashore"],
    barisal: ["Barishal", "Barishal"],
    "ঢাকা": ["Dhaka", "Dhaka"],
    "চট্টগ্রাম": ["Chattogram", "Chattogram"],
    "সিলেট": ["Sylhet", "Sylhet"],
    "রাজশাহী": ["Rajshahi", "Rajshahi"],
    "খুলনা": ["Khulna", "Khulna"],
    "বরিশাল": ["Barishal", "Barishal"],
    "রংপুর": ["Rangpur", "Rangpur"],
    "ময়মনসিংহ": ["Mymensingh", "Mymensingh"],
    "কুমিল্লা": ["Chattogram", "Cumilla"],
    "বগুড়া": ["Rajshahi", "Bogura"],
    "নোয়াখালী": ["Chattogram", "Noakhali"],
    "গাজীপুর": ["Dhaka", "Gazipur"],
  };

  for (const [alias, [div, dist]] of Object.entries(aliases)) {
    if (lower.includes(alias)) return { division: div, district: dist };
  }

  for (const [division, districts] of Object.entries(BANGLADESH_DIVISIONS)) {
    for (const district of districts) {
      if (lower.includes(district.toLowerCase())) {
        return { division, district };
      }
    }
    if (lower.includes(division.toLowerCase())) {
      return { division, district: division };
    }
  }
  return {};
}

export function extractAgeFromText(raw: string): number | undefined {
  const normalized = normalizeDigits(raw);
  const match = normalized.match(/\b(\d{1,2})\b/);
  if (!match) return undefined;
  const age = Number(match[1]);
  if (age >= 5 && age <= 85) return age;
  return undefined;
}

export function matchConcepts(raw: string): ConceptRule[] {
  return DREAM_AND_DECISION_RULES.filter((rule) =>
    rule.patterns.some((re) => re.test(raw))
  );
}

/**
 * Deterministic multilingual + Banglish understanding parser.
 * Handles English, Bengali, Banglish, mixed code-switching, typos, and informal Bangladeshi phrasing.
 */
export function parseBanglishInput(
  field: "upbringing" | "dream" | "current" | "alternate_decision" | "custom_choice" | "full",
  rawText: string
): ParsedIntroContext {
  const text = rawText.trim();
  const detectedInputLanguage = detectInputLanguage(text);
  const age = extractAgeFromText(text);
  const { division, district } = findDivisionAndDistrict(text);
  const matchedConcepts = matchConcepts(text);

  let settlementType: "VILLAGE" | "TOWN" | "CITY" | undefined;
  let locationLabelEn = "";
  let locationLabelBn = "";

  for (const loc of LOCATION_PATTERNS) {
    if (loc.patterns.some((p) => p.test(text))) {
      settlementType = loc.settlementType;
      locationLabelEn = loc.labelEn;
      locationLabelBn = loc.labelBn;
      break;
    }
  }

  if (!settlementType && district) {
    settlementType = district === "Dhaka" || district === "Chattogram" ? "CITY" : "TOWN";
  }

  const interests = Array.from(new Set(matchedConcepts.flatMap((c) => c.interests)));
  const tags = Array.from(new Set(matchedConcepts.flatMap((c) => c.tags)));

  const primaryConcept = matchedConcepts[0];

  // Build human-readable confirmation meaning
  let normalizedMeaningEn = text;
  let normalizedMeaningBn = text;
  let confidence = 0.85;
  let needsClarification = false;
  let clarificationQuestionEn: string | undefined;
  let clarificationQuestionBn: string | undefined;
  let clarificationQuestionBanglish: string | undefined;

  if (field === "upbringing") {
    if (settlementType || district) {
      const placeEn = district ? `${district}${settlementType === "VILLAGE" ? " (village)" : ""}` : locationLabelEn;
      const placeBn = district ? `${district}${settlementType === "VILLAGE" ? " (গ্রাম)" : ""}` : locationLabelBn;
      normalizedMeaningEn = `Grew up in ${placeEn}`;
      normalizedMeaningBn = `বেড়ে ওঠা: ${placeBn}`;
      confidence = 0.92;
    } else if (text.length < 3) {
      confidence = 0.3;
      needsClarification = true;
      clarificationQuestionEn = "Did you grow up in a village, a district town, or a big city like Dhaka?";
      clarificationQuestionBn = "আপনি কি গ্রামে, মফস্বল শহরে, নাকি ঢাকা/বড় শহরে বড় হয়েছেন?";
      clarificationQuestionBanglish = "Tumi ki grame, mofossol shohore, naki Dhaka/boro shohore boro hoyecho?";
    } else {
      normalizedMeaningEn = `Grew up in ${text}`;
      normalizedMeaningBn = `বেড়ে ওঠা: ${text}`;
      confidence = 0.72;
    }
  } else if (field === "dream") {
    if (primaryConcept) {
      normalizedMeaningEn = `Childhood dream: ${primaryConcept.labelEn}`;
      normalizedMeaningBn = `শৈশবের স্বপ্ন: ${primaryConcept.labelBn}`;
      confidence = 0.92;
    } else if (text.length < 3) {
      confidence = 0.35;
      needsClarification = true;
      clarificationQuestionEn = "Could you share a little more about what you dreamed of becoming as a child?";
      clarificationQuestionBn = "ছোটবেলায় কী হতে চেয়েছিলেন, আরেকটু খুলে বলবেন?";
      clarificationQuestionBanglish = "Choto belay ki hote cheyechile, arektu khule bolbe?";
    } else {
      normalizedMeaningEn = `Childhood dream: ${text}`;
      normalizedMeaningBn = `শৈশবের স্বপ্ন: ${text}`;
      confidence = 0.75;
    }
  } else if (field === "alternate_decision" || field === "custom_choice") {
    if (primaryConcept) {
      const earlyHint = /\b(age\s*theke|\bage\b|early|earlier|choto|school|suru\s*kortam|shuru\s*kortam|আগে|ছোটবেলা)\b/i.test(text);
      normalizedMeaningEn = earlyHint
        ? `Explore ${primaryConcept.labelEn} earlier in life`
        : `Explore ${primaryConcept.labelEn}`;
      normalizedMeaningBn = earlyHint
        ? `আগেভাগেই ${primaryConcept.labelBn}`
        : `${primaryConcept.labelBn}`;
      confidence = 0.92;
    } else if (text.length < 4 || /^(idk|na|nothing|hmm|ok|yes|no|\.\.\.)$/i.test(text)) {
      confidence = 0.3;
      needsClarification = true;
      clarificationQuestionEn = "What direction would you like your character to take here—for example, a new skill, study path, move, or creative dream?";
      clarificationQuestionBn = "এই মুহূর্তে চরিত্রটি কোন পথে যাক—যেমন নতুন দক্ষতা, পড়াশোনা, অন্য শহর, নাকি সৃজনশীল স্বপ্ন?";
      clarificationQuestionBanglish = "Ei muhurte character-ta kon pothe jak—notun skill, porashona, onno shohor, naki creative shopno?";
    } else {
      normalizedMeaningEn = text;
      normalizedMeaningBn = text;
      confidence = 0.76;
    }
  } else {
    normalizedMeaningEn = primaryConcept ? primaryConcept.labelEn : text;
    normalizedMeaningBn = primaryConcept ? primaryConcept.labelBn : text;
  }

  return {
    detectedInputLanguage,
    age,
    settlementType,
    division,
    district,
    locationLabel: district
      ? `${district}, ${division || "Bangladesh"}`
      : locationLabelEn || undefined,
    childhoodDream: field === "dream" ? primaryConcept?.id || text : undefined,
    currentActivity: field === "current" ? text : undefined,
    alternateDecision:
      field === "alternate_decision" || field === "custom_choice"
        ? primaryConcept?.id || text
        : undefined,
    inferredInterests: interests,
    inferredTags: tags,
    confidence,
    needsClarification,
    clarificationQuestionEn,
    clarificationQuestionBn,
    clarificationQuestionBanglish,
    normalizedMeaningEn,
    normalizedMeaningBn,
  };
}

/**
 * Basic safety guardrail for custom user decisions & inputs.
 */
const UNSAFE_CONTENT_PATTERNS = [
  /\b(suicide|kill\s*myself|self[\s-]*harm|bomb\s*making|terrorist\s*attack)\b/i,
  /আত্মহত্যা/,
];

export function validateCustomDecisionSafety(text: string): {
  safe: boolean;
  reasonEn?: string;
  reasonBn?: string;
} {
  const clean = text.trim();
  if (clean.length < 2) {
    return {
      safe: false,
      reasonEn: "Please write a short decision so the story knows where to go.",
      reasonBn: "গল্পটি এগিয়ে নিতে অনুগ্রহ করে ছোট একটি সিদ্ধান্ত লিখুন।",
    };
  }
  if (clean.length > 400) {
    return {
      safe: false,
      reasonEn: "Please keep your custom decision under 400 characters.",
      reasonBn: "অনুগ্রহ করে ৪০০ অক্ষরের মধ্যে আপনার সিদ্ধান্তটি লিখুন।",
    };
  }
  for (const re of UNSAFE_CONTENT_PATTERNS) {
    if (re.test(clean)) {
      return {
        safe: false,
        reasonEn: "ParallelLife focuses on hopeful, reflective fictional storytelling and cannot depict self-harm or violent acts. Please choose a different story direction.",
        reasonBn: "ParallelLife নিরাপদ ও মানবিক কাল্পনিক গল্প বলার প্ল্যাটফর্ম; অনুগ্রহ করে অন্য কোনো সিদ্ধান্ত বেছে নিন।",
      };
    }
  }
  return { safe: true };
}
