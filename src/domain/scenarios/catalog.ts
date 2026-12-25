export type JourneyLengthKey = "quick" | "full" | "deep";

export const JOURNEY_LENGTHS: Record<
  JourneyLengthKey,
  { beats: number; minutesEn: string; labelEn: string; labelBn: string }
> = {
  quick: { beats: 5, minutesEn: "~3 min", labelEn: "Quick Journey (5 choices)", labelBn: "দ্রুত যাত্রা (৫টি সিদ্ধান্ত)" },
  full: { beats: 12, minutesEn: "~7 min", labelEn: "Full Journey (12 choices)", labelBn: "পূর্ণ যাত্রা (১২টি সিদ্ধান্ত)" },
  deep: { beats: 20, minutesEn: "~14 min", labelEn: "Deep Journey (20 choices)", labelBn: "গভীর যাত্রা (২০টি সিদ্ধান্ত)" },
};

export interface WhatIfScenarioPreset {
  id: string;
  edition: "trending" | "nostalgia" | "seasonal" | "career";
  mode: "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE";
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  sceneKey: string;
  defaultAge: number;
  settlementType: "VILLAGE" | "TOWN" | "CITY";
  division: string;
  district: string;
  dream: string;
  alternateDesire: string;
  tags: string[];
  accentColor: string;
}

export const TRENDING_SCENARIOS: WhatIfScenarioPreset[] = [
  {
    id: "return-to-childhood",
    edition: "nostalgia",
    mode: "REWRITE_PAST",
    titleEn: "What if I returned to my childhood?",
    titleBn: "যদি শৈশবে ফিরে যেতে পারতাম?",
    subtitleEn: "Golden afternoons, village ponds, and a chance to choose again.",
    subtitleBn: "সোনালি বিকেল, পুকুরপাড় আর নতুন করে শুরু করার আরেকটি সুযোগ।",
    sceneKey: "chapter-childhood",
    defaultAge: 23,
    settlementType: "VILLAGE",
    division: "Rajshahi",
    district: "Bogura",
    dream: "living a free, curious childhood",
    alternateDesire: "treasuring early friendships and curiosity",
    tags: ["childhood", "village", "nostalgia"],
    accentColor: "#F2C879",
  },
  {
    id: "follow-childhood-dream",
    edition: "trending",
    mode: "REWRITE_PAST",
    titleEn: "What if I followed my childhood dream?",
    titleBn: "যদি ছোটবেলার স্বপ্নটার পিছু নিতাম?",
    subtitleEn: "A young dreamer watching airplanes cross the rural sky.",
    subtitleBn: "গ্রামের আকাশে বিমান দেখে বড় হওয়া এক মনের অজানা যাত্রা।",
    sceneKey: "chapter-childhood",
    defaultAge: 22,
    settlementType: "VILLAGE",
    division: "Rajshahi",
    district: "Bogura",
    dream: "becoming a pilot in aviation",
    alternateDesire: "never giving up the dream of flying",
    tags: ["pilot", "aviation", "dream"],
    accentColor: "#8B5CF6",
  },
  {
    id: "different-subject",
    edition: "trending",
    mode: "REWRITE_PAST",
    titleEn: "What if I studied a different subject?",
    titleBn: "যদি অন্য বিষয়ে পড়াশোনা করতাম?",
    subtitleEn: "Switching tracks between science, arts, literature, or tech.",
    subtitleBn: "বিজ্ঞান, মানবিক, সাহিত্য নাকি প্রযুক্তি—ভিন্ন একটি ক্লাসরুমের গল্প।",
    sceneKey: "chapter-college",
    defaultAge: 24,
    settlementType: "TOWN",
    division: "Chattogram",
    district: "Cumilla",
    dream: "studying something I truly loved",
    alternateDesire: "choosing a different subject at university",
    tags: ["education", "university", "subject_change"],
    accentColor: "#7292CE",
  },
  {
    id: "moved-abroad",
    edition: "trending",
    mode: "SIMULATE_FUTURE",
    titleEn: "What if I moved abroad?",
    titleBn: "যদি বিদেশে পাড়ি জমাতাম?",
    subtitleEn: "Airports, winter mornings, global teams, and missing Eid home.",
    subtitleBn: "নতুন শহর, শীতের সকাল, আর প্রতি ঈদে দেশের টান।",
    sceneKey: "mode-abroad",
    defaultAge: 24,
    settlementType: "CITY",
    division: "Dhaka",
    district: "Dhaka",
    dream: "building an international life abroad",
    alternateDesire: "moving abroad for higher studies and career",
    tags: ["abroad", "scholarship", "global"],
    accentColor: "#7292CE",
  },
  {
    id: "started-programming-earlier",
    edition: "trending",
    mode: "REWRITE_PAST",
    titleEn: "What if I started programming earlier?",
    titleBn: "যদি আগেভাগেই কোডিং শিখতাম?",
    subtitleEn: "Monsoon study nights, an old CRT monitor, and lines of code.",
    subtitleBn: "বর্ষার রাত, পুরোনো কম্পিউটার আর কোডিংয়ের প্রথম জগৎ।",
    sceneKey: "chapter-school",
    defaultAge: 23,
    settlementType: "VILLAGE",
    division: "Dhaka",
    district: "Gazipur",
    dream: "becoming a pilot in aviation",
    alternateDesire: "learning programming and coding earlier",
    tags: ["programming", "coding", "tech"],
    accentColor: "#8B5CF6",
  },
  {
    id: "another-university",
    edition: "trending",
    mode: "REWRITE_PAST",
    titleEn: "What if I chose another university?",
    titleBn: "যদি অন্য বিশ্ববিদ্যালয়ে পড়তাম?",
    subtitleEn: "Red-brick arches, evening tea stalls, and different friendships.",
    subtitleBn: "লাল ইটের ক্যাম্পাস, চায়ের আড্ডা আর ভিন্ন বন্ধুদের গল্প।",
    sceneKey: "chapter-university",
    defaultAge: 23,
    settlementType: "CITY",
    division: "Dhaka",
    district: "Dhaka",
    dream: "experiencing a vibrant campus life",
    alternateDesire: "joining a different university campus",
    tags: ["university", "campus", "friends"],
    accentColor: "#F2C879",
  },
  {
    id: "paths-never-crossed",
    edition: "nostalgia",
    mode: "REWRITE_PAST",
    titleEn: "What if our paths never crossed?",
    titleBn: "যদি আমাদের পথ কখনো না মিলত?",
    subtitleEn: "One chance meeting that quietly changed an entire decade.",
    subtitleBn: "একটি অপ্রত্যাশিত দেখা, যা বদলে দিয়েছিল পুরো একটা অধ্যায়।",
    sceneKey: "mode-memories",
    defaultAge: 25,
    settlementType: "TOWN",
    division: "Sylhet",
    district: "Sylhet",
    dream: "finding meaningful connections",
    alternateDesire: "imagining life if one pivotal meeting never happened",
    tags: ["relationship", "memories", "reflection"],
    accentColor: "#8B5CF6",
  },
  {
    id: "started-own-business",
    edition: "career",
    mode: "SIMULATE_FUTURE",
    titleEn: "What if I started my own business?",
    titleBn: "যদি নিজের ব্যবসা শুরু করতাম?",
    subtitleEn: "Risk, late-night notebooks, and building something of your own in Dhaka.",
    subtitleBn: "ঝুঁকি, রাত জেগে পরিকল্পনা আর ঢাকায় নিজের উদ্যোগ গড়া।",
    sceneKey: "chapter-career",
    defaultAge: 26,
    settlementType: "CITY",
    division: "Dhaka",
    district: "Dhaka",
    dream: "becoming an independent founder",
    alternateDesire: "starting my own business or startup",
    tags: ["business", "startup", "entrepreneur"],
    accentColor: "#F2C879",
  },
  {
    id: "never-left-hometown",
    edition: "seasonal",
    mode: "REWRITE_PAST",
    titleEn: "What if I never left my hometown?",
    titleBn: "যদি কখনো নিজের শহর না ছাড়তাম?",
    subtitleEn: "Quiet rivers, family dinners, and growing deep roots at home.",
    subtitleBn: "নদীর ধার, পরিবারের সান্নিধ্য আর নিজের মাটিতেই শিকড় গড়া।",
    sceneKey: "chapter-midlife",
    defaultAge: 27,
    settlementType: "TOWN",
    division: "Barishal",
    district: "Barishal",
    dream: "building a peaceful life close to family",
    alternateDesire: "staying close to hometown and family roots",
    tags: ["family", "roots", "hometown"],
    accentColor: "#7292CE",
  },
  {
    id: "started-life-again",
    edition: "trending",
    mode: "NEW_LIFE",
    titleEn: "What if I started life again?",
    titleBn: "যদি নতুন করে জীবন শুরু করতাম?",
    subtitleEn: "A fresh canvas across Bangladesh—every chapter wide open.",
    subtitleBn: "বাংলাদেশের পটভূমিতে সম্পূর্ণ নতুন এক জীবনচিত্র।",
    sceneKey: "hero-crossroads",
    defaultAge: 20,
    settlementType: "VILLAGE",
    division: "Khulna",
    district: "Jashore",
    dream: "exploring art, technology, and travel",
    alternateDesire: "starting life fresh with open curiosity",
    tags: ["parallel", "creative", "tech"],
    accentColor: "#8B5CF6",
  },
];

export function getDailyWhatIfScenario(): WhatIfScenarioPreset {
  const today = new Date();
  const seed = today.getUTCFullYear() * 366 + today.getUTCMonth() * 31 + today.getUTCDate();
  return TRENDING_SCENARIOS[seed % TRENDING_SCENARIOS.length];
}

export function getSurpriseScenario(): WhatIfScenarioPreset {
  return TRENDING_SCENARIOS[Math.floor(Math.random() * TRENDING_SCENARIOS.length)];
}

export interface FlashbackMemory {
  id: string;
  yearMin: number;
  titleEn: string;
  titleBn: string;
  sceneKey: string;
  memoryEn: string;
  memoryBn: string;
  scenarioPrompt: string;
}

export const FLASHBACK_MEMORIES: FlashbackMemory[] = [
  {
    id: "fb_village_cricket",
    yearMin: 1960,
    titleEn: "Monsoon Cricket Match",
    titleBn: "বর্ষার বিকেলে মাঠের ক্রিকেট",
    sceneKey: "chapter-primary",
    memoryEn: "Tape-tennis ball, chalk wickets on a red wall, and shouting for one last over before maghrib.",
    memoryBn: "টেপ-টেনিস বল, দেয়ালে চকের দাগ আর মাগরিবের আগে শেষ ওভারের উত্তেজনা।",
    scenarioPrompt: "joining the district cricket team as a teenager",
  },
  {
    id: "fb_rainy_school",
    yearMin: 1960,
    titleEn: "Rainy Day School Bell",
    titleBn: "বৃষ্টির দিনের স্কুল ছুটি",
    sceneKey: "chapter-childhood",
    memoryEn: "Socks soaked in puddle water, paper boats racing down the lane, and warm khichuri waiting at home.",
    memoryBn: "পানিতে ভেজা জুতা, কাগজের নৌকা ভাসানো আর বাসায় গরম খিচুড়ির ঘ্রাণ।",
    scenarioPrompt: "writing stories and poems during rainy afternoons",
  },
  {
    id: "fb_first_computer",
    yearMin: 1998,
    titleEn: "The First Glowing Monitor",
    titleBn: "প্রথম কম্পিউটারের আলো",
    sceneKey: "chapter-school",
    memoryEn: "Hearing the whir of a desktop fan, opening Paint and Notepad, and realizing machines can create worlds.",
    memoryBn: "ডেস্কটপ ফ্যানের শব্দ, প্রথমবার স্ক্রিনে নিজের নাম লেখা আর নতুন এক জগতের সন্ধান।",
    scenarioPrompt: "learning programming earlier in school",
  },
  {
    id: "fb_eid_morning",
    yearMin: 1960,
    titleEn: "New Eid Clothes & Dawn",
    titleBn: "ঈদের নতুন জামা ও ভোর",
    sceneKey: "mode-memories",
    memoryEn: "Sleeping with crisp new clothes folded under the pillow, scent of semai, and cousins rushing down the stairs.",
    memoryBn: "বালিশের পাশে নতুন জামা, সেমাইয়ের সুবাস আর চাচাতো-মামাতো ভাইবোনদের হাসি।",
    scenarioPrompt: "preserving childhood bonds closer through adulthood",
  },
  {
    id: "fb_first_mobile",
    yearMin: 2004,
    titleEn: "First Keypad Phone & SMS",
    titleBn: "প্রথম কিপ্যাড ফোন ও এসএমএস",
    sceneKey: "chapter-college",
    memoryEn: "Counting 160 characters carefully, playing Snake in the dark, and late-night exam prep calls with friends.",
    memoryBn: "১৬০ অক্ষরের হিসাব করে এসএমএস লেখা আর পরীক্ষার আগের রাতে বন্ধুদের ফোন।",
    scenarioPrompt: "staying in touch with old college friends",
  },
];
