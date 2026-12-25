import type { AttributeKey } from "@/domain/events/schema";

export type LifeAttributes = Record<AttributeKey, number>;

export interface SimulationStateSnapshot {
  attributes: LifeAttributes;
  monthlyIncomeBdt: number;
  monthlyExpenseBdt: number;
  savingsBdt: number;
  skills: string[];
  flags: Record<string, boolean | string | number>;
  completedEventIds: string[];
  chosenEventChoices: Record<string, string>;
}

export interface PendingEffectRecord {
  id?: string;
  triggerAge: number;
  triggerChapter?: number | null;
  triggerTag?: string | null;
  effectType: string;
  payload: {
    attributeDeltas?: Partial<LifeAttributes>;
    financialDelta?: {
      monthlyIncomeBdt?: number;
      monthlyExpenseBdt?: number;
      savingsBdt?: number;
    };
    setFlag?: string;
    addSkill?: string;
  };
  reasonEn: string;
  reasonBn: string;
  status: "PENDING" | "TRIGGERED" | "EXPIRED";
}

export interface CharacterContext {
  name: string;
  birthYear: number;
  startingAge: number;
  mode: "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE" | "PARALLEL_UNIVERSE";
  settlementType: "VILLAGE" | "TOWN" | "CITY";
  division?: string | null;
  district?: string | null;
  country: string;
  financialResources: string;
  familySupport: string;
  responsibilities: string;
  interests: string[];
  dreams: string[];
}

export interface ArchetypeDefinition {
  key: string;
  titleEn: string;
  titleBn: string;
  taglineEn: string;
  taglineBn: string;
}

export const LIFE_ARCHETYPES: ArchetypeDefinition[] = [
  { key: "dreamer", titleEn: "The Dreamer", titleBn: "স্বপ্নদ্রষ্টা", taglineEn: "Always listening for a quieter horizon beyond the obvious road.", taglineBn: "পরিচিত পথের ওপারে সবসময় নতুন দিগন্তের ডাক শোনেন।" },
  { key: "builder", titleEn: "The Builder", titleBn: "নির্মাতা", taglineEn: "Turns small curiosities and steady craft into lasting things.", taglineBn: "ছোট্ট কৌতূহল আর নিরলস চেষ্টায় গড়েন স্থায়ী কিছু।" },
  { key: "explorer", titleEn: "The Explorer", titleBn: "অভিযাত্রী", taglineEn: "Steps into unfamiliar cities, ideas, and seasons with courage.", taglineBn: "অচেনা শহর, নতুন ভাবনা আর অজানা ঋতুতে পা রাখেন সাহস নিয়ে।" },
  { key: "thinker", titleEn: "The Thinker", titleBn: "চিন্তাবিদ", taglineEn: "Reads deeply between the lines of every turning point.", taglineBn: "জীবনের প্রতিটি বাঁকের ভেতরের অর্থ খুঁজে নেন গভীরভাবে।" },
  { key: "rebel", titleEn: "The Rebel", titleBn: "প্রথাবিরোধী", taglineEn: "Questions inherited scripts to write a story in their own voice.", taglineBn: "চেনা ছক ভেঙে নিজের ভাষায় লেখেন নিজের গল্প।" },
  { key: "guardian", titleEn: "The Guardian", titleBn: "অভিভাবক", taglineEn: "Carries warmth, steadiness, and shelter for the people they love.", taglineBn: "প্রিয়জনদের জন্য বয়ে বেড়ান আশ্রয়, মমতা আর স্থিরতা।" },
  { key: "artist", titleEn: "The Artist", titleBn: "শিল্পী", taglineEn: "Finds rhythm, memory, and meaning in everyday Bangladeshi light.", taglineBn: "প্রতিদিনের আলো-ছায়ায় খুঁজে পান সুর, স্মৃতি আর শিল্প।" },
  { key: "visionary", titleEn: "The Visionary", titleBn: "দূরদর্শী", taglineEn: "Sees tomorrow's bridge long before the river is crossed.", taglineBn: "নদী পেরোনোর আগেই দেখতে পান আগামী দিনের সেতু।" },
  { key: "wanderer", titleEn: "The Wanderer", titleBn: "ভবঘুরে পথিক", taglineEn: "Collects stories across districts, railways, and unexpected detours.", taglineBn: "জেলা, রেলপথ আর অপ্রত্যাশিত বাঁকে জমিয়ে রাখেন অজস্র গল্প।" },
  { key: "storyteller", titleEn: "The Storyteller", titleBn: "গল্পকার", taglineEn: "Remembers the small details that turn ordinary years into literature.", taglineBn: "সাধারণ বছরগুলোকে অসাধারণ করে তোলা ছোট্ট স্মৃতিগুলো আগলে রাখেন।" },
  { key: "quiet_achiever", titleEn: "The Quiet Achiever", titleBn: "নীরব সাধক", taglineEn: "Moves gently without noise, leaving deep roots wherever they stand.", taglineBn: "কোলাহল ছাড়াই নীরব সাধনায় তৈরি করেন গভীর শিকড়।" },
  { key: "curious_mind", titleEn: "The Curious Mind", titleBn: "কৌতূহলী মন", taglineEn: "Never stops asking 'what if?' at any chapter of life.", taglineBn: "জীবনের কোনো অধ্যায়েই 'যদি এমন হতো?' প্রশ্ন করা থামান না।" },
];

export interface CharacterPreset {
  key: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  defaults: {
    birthYear: number;
    startingAge: number;
    division: string;
    district: string;
    settlementType: "VILLAGE" | "TOWN" | "CITY";
    financialResources: string;
    familySupport: string;
    responsibilities: string;
    interests: string[];
    dreams: string[];
  };
}

export const CHARACTER_PRESETS: CharacterPreset[] = [
  {
    key: "village_childhood",
    nameEn: "Village Childhood",
    nameBn: "গ্রামের শৈশব",
    descriptionEn: "Green paddy fields, monsoon ponds, Eid visits, and big dreams under wide skies.",
    descriptionBn: "সবুজ ধানের ক্ষেত, বর্ষার পুকুর, ঈদের ছুটি আর খোলা আকাশের নিচে বড় স্বপ্ন।",
    defaults: {
      birthYear: 2001,
      startingAge: 5,
      division: "Rajshahi",
      district: "Bogura",
      settlementType: "VILLAGE",
      financialResources: "modest",
      familySupport: "warm",
      responsibilities: "moderate",
      interests: ["cricket", "reading", "nature"],
      dreams: ["university", "support_family"],
    },
  },
  {
    key: "small_town_student",
    nameEn: "Small-Town Student",
    nameBn: "মফস্বলের শিক্ষার্থী",
    descriptionEn: "District town schools, bicycle commutes, coaching evenings, and quiet ambition.",
    descriptionBn: "জেলা শহরের স্কুল, সাইকেলে যাতায়াত, সন্ধ্যার পড়াশোনা আর নীরব স্বপ্ন।",
    defaults: {
      birthYear: 2000,
      startingAge: 11,
      division: "Chattogram",
      district: "Cumilla",
      settlementType: "TOWN",
      financialResources: "moderate",
      familySupport: "supportive",
      responsibilities: "balanced",
      interests: ["science", "debate", "books"],
      dreams: ["public_university", "career_stability"],
    },
  },
  {
    key: "dhaka_city_childhood",
    nameEn: "Dhaka City Childhood",
    nameBn: "ঢাকা শহরের শৈশব",
    descriptionEn: "Rooftop kites, Book Fair afternoons, traffic rhythms, and fast-moving choices.",
    descriptionBn: "ছাদের ঘুড়ি, বইমেলার বিকেল, জ্যামের শহর আর দ্রুত বদলে যাওয়া সুযোগ।",
    defaults: {
      birthYear: 2002,
      startingAge: 8,
      division: "Dhaka",
      district: "Dhaka",
      settlementType: "CITY",
      financialResources: "comfortable",
      familySupport: "supportive",
      responsibilities: "light",
      interests: ["technology", "music", "photography"],
      dreams: ["global_career", "creative_freedom"],
    },
  },
  {
    key: "tech_enthusiast",
    nameEn: "Technology Enthusiast",
    nameBn: "প্রযুক্তিপ্রেমী",
    descriptionEn: "Drawn to computers, late-night coding, cyber cafes, and building things from scratch.",
    descriptionBn: "কম্পিউটার, রাত জেগে কোডিং, প্রযুক্তি শেখা আর নিজের হাতে কিছু বানানোর নেশা।",
    defaults: {
      birthYear: 1999,
      startingAge: 12,
      division: "Dhaka",
      district: "Gazipur",
      settlementType: "TOWN",
      financialResources: "moderate",
      familySupport: "curious",
      responsibilities: "balanced",
      interests: ["programming", "electronics", "gaming"],
      dreams: ["software_engineering", "startup"],
    },
  },
  {
    key: "artistic_dreamer",
    nameEn: "Artistic Dreamer",
    nameBn: "শিল্পমনা স্বপ্নচারী",
    descriptionEn: "Stories, music, cinema, sketching, and searching for an authentic creative path.",
    descriptionBn: "গল্প, গান, সিনেমা, আঁকাআঁকি আর নিজের মতো সৃজনশীল পথ খোঁজা।",
    defaults: {
      birthYear: 2001,
      startingAge: 14,
      division: "Sylhet",
      district: "Sylhet",
      settlementType: "CITY",
      financialResources: "moderate",
      familySupport: "mixed",
      responsibilities: "balanced",
      interests: ["writing", "music", "design"],
      dreams: ["author", "filmmaker"],
    },
  },
  {
    key: "sports_enthusiast",
    nameEn: "Sports Enthusiast",
    nameBn: "ক্রীড়াপ্রেমী",
    descriptionEn: "Morning cricket practice, district tournaments, teamwork, and grit.",
    descriptionBn: "ভোরের ক্রিকেট অনুশীলন, জেলা পর্যায়ের টুর্নামেন্ট, দলগত চেতনা আর অধ্যবসায়।",
    defaults: {
      birthYear: 2003,
      startingAge: 10,
      division: "Khulna",
      district: "Jashore",
      settlementType: "TOWN",
      financialResources: "modest",
      familySupport: "warm",
      responsibilities: "moderate",
      interests: ["cricket", "football", "fitness"],
      dreams: ["sports_academy", "coach"],
    },
  },
  {
    key: "aspiring_entrepreneur",
    nameEn: "Aspiring Entrepreneur",
    nameBn: "উদ্যোক্তা হওয়ার স্বপ্ন",
    descriptionEn: "Spotting local problems, early hustles, family trade lessons, and building ventures.",
    descriptionBn: "স্থানীয় সমস্যার সমাধান খোঁজা, ছোট উদ্যোগ, ব্যবসার অভিজ্ঞতা আর নিজের প্রতিষ্ঠান গড়া।",
    defaults: {
      birthYear: 1998,
      startingAge: 17,
      division: "Chattogram",
      district: "Chattogram",
      settlementType: "CITY",
      financialResources: "moderate",
      familySupport: "practical",
      responsibilities: "high",
      interests: ["business", "freelancing", "community"],
      dreams: ["own_company", "financial_independence"],
    },
  },
];
