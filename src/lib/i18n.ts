export type Locale = "en" | "bn";
export type ThemeMode = "midnight" | "memories";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBengaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatNumber(n: number, locale: Locale): string {
  const formatted = Math.round(n).toLocaleString("en-IN");
  return locale === "bn" ? toBengaliDigits(formatted) : formatted;
}

export function formatBdt(amount: number, locale: Locale): string {
  const formatted = formatNumber(amount, locale);
  return locale === "bn" ? `৳${formatted}` : `৳${formatted} BDT`;
}

export function formatDateLocalized(date: Date | string, locale: Locale): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export const ATTRIBUTE_LABELS: Record<string, { en: string; bn: string }> = {
  educationExperience: { en: "Education Experience", bn: "শিক্ষাগত অভিজ্ঞতা" },
  technicalExperience: { en: "Technical Experience", bn: "প্রযুক্তিগত দক্ষতা" },
  creativeDevelopment: { en: "Creative Development", bn: "সৃজনশীল বিকাশ" },
  careerExperience: { en: "Career Experience", bn: "কর্মজীবনের অভিজ্ঞতা" },
  financialResources: { en: "Financial Resources", bn: "আর্থিক সচ্ছলতা" },
  availableTime: { en: "Available Time", bn: "অবসর সময়" },
  socialConnections: { en: "Social Connections", bn: "সামাজিক সম্পর্ক" },
  familyResponsibilities: { en: "Family Responsibilities", bn: "পারিবারিক দায়িত্ব" },
  personalFreedom: { en: "Personal Freedom", bn: "ব্যক্তিগত স্বাধীনতা" },
  personalSatisfaction: { en: "Personal Satisfaction", bn: "মানসিক প্রশান্তি" },
};

export const UI_COPY = {
  en: {
    brand: "ParallelLife",
    tagline: "One life. Infinite possibilities.",
    heroHeadline: "What if your life had taken a different path?",
    heroSub: "Explore fictional alternate lives shaped by Bangladeshi childhoods, education choices, quiet turning points, and dreams you never forgot.",
    ctaPrimary: "Explore My Parallel Life",
    ctaSecondaryNew: "Create a Fictional Life",
    ctaSecondaryContinue: "Continue My Journey",
    disclaimerShort: "ParallelLife scenarios are fictional interactive stories—never real predictions or measures of human worth.",
    nav: {
      explore: "Explore",
      myUniverses: "My Universes",
      howItWorks: "How It Works",
      dashboard: "Dashboard",
      story: "Story",
      multiverse: "Multiverse",
      compare: "Compare",
      lab: "Sim Lab",
      diary: "Diary",
      museum: "Museum",
      shareStudio: "Share Studio",
      settings: "Settings",
      admin: "Admin",
      login: "Sign In",
      register: "Sign Up",
      start: "Start",
    },
    modes: {
      REWRITE_PAST: { title: "Rewrite the Past", desc: "Return to a childhood or student crossroads and explore an alternate timeline." },
      SIMULATE_FUTURE: { title: "Simulate the Future", desc: "Explore hypothetical 1, 5, 10, or 20-year possibilities with clear assumptions." },
      NEW_LIFE: { title: "Create a New Life", desc: "Begin a fresh fictional Bangladeshi life from early childhood or any chapter." },
      PARALLEL_UNIVERSE: { title: "Explore Parallel Universes", desc: "Branch from any decision, compare alternate realities, and replay turning points." },
      DIARY: { title: "Real Life Diary", desc: "Keep private real-world memories strictly separated from simulated fiction." },
    },
  },
  bn: {
    brand: "ParallelLife",
    tagline: "একটি জীবন। অসংখ্য সম্ভাবনা।",
    heroHeadline: "জীবনটা অন্য পথে গেলে কেমন হতো?",
    heroSub: "বাংলাদেশের শৈশব, শিক্ষাজীবনের বাঁক, প্রিয়জনদের মমতা আর অপূর্ণ স্বপ্নের হাত ধরে ঘুরে আসুন আপনার কাল্পনিক সমান্তরাল জীবন থেকে।",
    ctaPrimary: "আমার সমান্তরাল জীবন দেখুন",
    ctaSecondaryNew: "নতুন কাল্পনিক জীবন তৈরি করুন",
    ctaSecondaryContinue: "আমার যাত্রা চালিয়ে যান",
    disclaimerShort: "ParallelLife-এর প্রতিটি গল্প সম্পূর্ণ কাল্পনিক—এটি বাস্তব ভবিষ্যদ্বাণী বা কোনো মানুষের মূল্যায়ন নয়।",
    nav: {
      explore: "গ্যালারি",
      myUniverses: "আমার মহাবিশ্ব",
      howItWorks: "কীভাবে কাজ করে",
      dashboard: "ড্যাশবোর্ড",
      story: "গল্প",
      multiverse: "মাল্টিভার্স",
      compare: "তুলনা",
      lab: "সিম ল্যাব",
      diary: "ডায়েরি",
      museum: "মিউজিয়াম",
      shareStudio: "শেয়ার স্টুডিও",
      settings: "সেটিংস",
      admin: "অ্যাডমিন",
      login: "লগইন",
      register: "অ্যাকাউন্ট খুলুন",
      start: "শুরু করুন",
    },
    modes: {
      REWRITE_PAST: { title: "অতীত নতুন করে লিখুন", desc: "শৈশব বা শিক্ষাজীবনের কোনো এক বাঁকে ফিরে গিয়ে ভিন্ন সিদ্ধান্তের গল্প দেখুন।" },
      SIMULATE_FUTURE: { title: "ভবিষ্যৎ কল্পনা করুন", desc: "১, ৫, ১০ বা ২০ বছরের সম্ভাব্য কাল্পনিক পথ ও সিদ্ধান্তের প্রভাব দেখুন।" },
      NEW_LIFE: { title: "নতুন জীবন শুরু করুন", desc: "বাংলাদেশের যেকোনো প্রান্ত থেকে সম্পূর্ণ নতুন একটি কাল্পনিক জীবন শুরু করুন।" },
      PARALLEL_UNIVERSE: { title: "সমান্তরাল মহাবিশ্ব", desc: "যেকোনো সিদ্ধান্ত থেকে নতুন শাখা খুলুন এবং একাধিক জীবনের তুলনা করুন।" },
      DIARY: { title: "বাস্তব জীবনের ডায়েরি", desc: "আপনার একান্ত ব্যক্তিগত স্মৃতি ও অনুভূতি—সিমুলেশন থেকে সম্পূর্ণ আলাদা।" },
    },
  },
} as const;
