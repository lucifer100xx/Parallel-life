export interface RecapTemplateDefinition {
  slug: string;
  nameEn: string;
  nameBn: string;
  styleCategory:
    | "cinematic_dark"
    | "nostalgic_bangladesh"
    | "vintage_film"
    | "scrapbook"
    | "minimal_editorial"
    | "portrait_storytelling"
    | "split_universe"
    | "warm_countryside"
    | "futuristic_multiverse";
  descriptionEn: string;
  descriptionBn: string;
  config: {
    bgStart: string;
    bgEnd: string;
    cardBg: string;
    accent: string;
    secondaryAccent: string;
    textPrimary: string;
    textMuted: string;
    border: string;
    artKey: string;
    layout: "classic" | "split" | "letter" | "chapters" | "filmstrip" | "editorial";
  };
}

export const RECAP_TEMPLATES: RecapTemplateDefinition[] = [
  {
    slug: "the-life-i-could-have-lived",
    nameEn: "The Life I Could Have Lived",
    nameBn: "যে জীবনটা আমার হতে পারত",
    styleCategory: "cinematic_dark",
    descriptionEn: "Midnight indigo theatrical poster highlighting your signature turning points.",
    descriptionBn: "মিডনাইট ইন্ডিগো সিনেমাটিক পোস্টার—আপনার জীবনের বড় মোড়গুলো নিয়ে।",
    config: { bgStart: "#141322", bgEnd: "#241D3D", cardBg: "rgba(33,30,50,0.88)", accent: "#8B5CF6", secondaryAccent: "#F5C478", textPrimary: "#F8F6FF", textMuted: "#C5BFD9", border: "#F5C478", artKey: "hero-crossroads", layout: "classic" },
  },
  {
    slug: "another-universe-another-me",
    nameEn: "Another Universe, Another Me",
    nameBn: "অন্য মহাবিশ্ব, অন্য এক আমি",
    styleCategory: "futuristic_multiverse",
    descriptionEn: "Luminous orbital rings tracing an alternate self across parallel space.",
    descriptionBn: "সমান্তরাল মহাবিশ্বের কক্ষপথে আরেক আমির গল্প।",
    config: { bgStart: "#0E1020", bgEnd: "#17253B", cardBg: "rgba(22,30,49,0.88)", accent: "#14B8A6", secondaryAccent: "#8B5CF6", textPrimary: "#F1FAFF", textMuted: "#A9C4D4", border: "#14B8A6", artKey: "mode-abroad", layout: "classic" },
  },
  {
    slug: "my-parallel-life",
    nameEn: "My Parallel Life",
    nameBn: "আমার সমান্তরাল জীবন",
    styleCategory: "cinematic_dark",
    descriptionEn: "Signature ParallelLife midnight-and-gold story frame.",
    descriptionBn: "প্যারালাললাইফের নিজস্ব মিডনাইট ও সোনালি ফ্রেম।",
    config: { bgStart: "#141322", bgEnd: "#1F1B30", cardBg: "rgba(33,30,50,0.92)", accent: "#F5C478", secondaryAccent: "#8B5CF6", textPrimary: "#FFFDF7", textMuted: "#BEB8D0", border: "#8B5CF6", artKey: "hero-crossroads", layout: "classic" },
  },
  {
    slug: "childhood-memories",
    nameEn: "Childhood Memories",
    nameBn: "শৈশবের সোনালি স্মৃতি",
    styleCategory: "nostalgic_bangladesh",
    descriptionEn: "Warm cream & terracotta scrapbook frame evoking Bangladeshi childhood afternoons.",
    descriptionBn: "বাংলাদেশের গ্রামের বিকেল আর শৈশবের নস্টালজিক স্মৃতির অ্যালবাম।",
    config: { bgStart: "#F5EFE5", bgEnd: "#EADBC6", cardBg: "rgba(255,250,242,0.92)", accent: "#B56D43", secondaryAccent: "#687B59", textPrimary: "#3F342B", textMuted: "#736355", border: "#B56D43", artKey: "chapter-childhood", layout: "editorial" },
  },
  {
    slug: "the-life-i-dreamed-of",
    nameEn: "The Life I Dreamed Of",
    nameBn: "স্বপ্নে দেখা সেই জীবন",
    styleCategory: "portrait_storytelling",
    descriptionEn: "Poetic twilight portrait framing the dream you followed.",
    descriptionBn: "কাব্যিক সন্ধ্যার আলোয় আপনার স্বপ্নের জীবনকথা।",
    config: { bgStart: "#1A152C", bgEnd: "#2E2244", cardBg: "rgba(34,26,52,0.88)", accent: "#F5C478", secondaryAccent: "#14B8A6", textPrimary: "#FFF9EE", textMuted: "#CFC4DF", border: "#F5C478", artKey: "chapter-university", layout: "classic" },
  },
  {
    slug: "different-choices-different-stories",
    nameEn: "Different Choices, Different Stories",
    nameBn: "ভিন্ন সিদ্ধান্ত, ভিন্ন গল্প",
    styleCategory: "split_universe",
    descriptionEn: "Side-by-side crossroads layout contrasting two diverging moments.",
    descriptionBn: "দুটি ভিন্ন পথের গল্প পাশাপাশি তুলনা করার কার্ড।",
    config: { bgStart: "#141322", bgEnd: "#252039", cardBg: "rgba(33,30,50,0.9)", accent: "#8B5CF6", secondaryAccent: "#14B8A6", textPrimary: "#F8F6FF", textMuted: "#B8B2CA", border: "#F5C478", artKey: "hero-crossroads", layout: "split" },
  },
  {
    slug: "my-life-wrapped",
    nameEn: "My Life Wrapped",
    nameBn: "আমার জীবনের সংকলন",
    styleCategory: "futuristic_multiverse",
    descriptionEn: "Bold chapter-by-chapter recap summary inspired by annual wraps.",
    descriptionBn: "অধ্যায় ধরে আপনার সমান্তরাল জীবনের রঙিন সংকলন।",
    config: { bgStart: "#121328", bgEnd: "#2B1E4A", cardBg: "rgba(28,25,52,0.9)", accent: "#A78BFA", secondaryAccent: "#2DD4BF", textPrimary: "#FFFFFF", textMuted: "#C7C2E0", border: "#A78BFA", artKey: "chapter-career", layout: "chapters" },
  },
  {
    slug: "actual-life-vs-parallel-life",
    nameEn: "Actual Life vs Parallel Life",
    nameBn: "বাস্তব জীবন বনাম সমান্তরাল জীবন",
    styleCategory: "split_universe",
    descriptionEn: "Dual-column editorial card comparing origin reality and alternate universe.",
    descriptionBn: "বাস্তব শুরুর সাথে কাল্পনিক সমান্তরাল জীবনের মেলবন্ধন।",
    config: { bgStart: "#161425", bgEnd: "#1E2634", cardBg: "rgba(28,27,44,0.92)", accent: "#F5C478", secondaryAccent: "#8B5CF6", textPrimary: "#FAF8FF", textMuted: "#C1BCD4", border: "#F5C478", artKey: "hero-crossroads", layout: "split" },
  },
  {
    slug: "my-alternate-career",
    nameEn: "My Alternate Career",
    nameBn: "আমার বিকল্প কর্মজীবন",
    styleCategory: "minimal_editorial",
    descriptionEn: "Crisp Dhaka skyline editorial card spotlighting your alternate vocation.",
    descriptionBn: "ঢাকার সন্ধ্যার আলোয় আপনার বিকল্প পেশাগত যাত্রা।",
    config: { bgStart: "#151926", bgEnd: "#242B3E", cardBg: "rgba(30,36,52,0.92)", accent: "#14B8A6", secondaryAccent: "#F5C478", textPrimary: "#F5F7FA", textMuted: "#B0BACB", border: "#14B8A6", artKey: "chapter-career", layout: "editorial" },
  },
  {
    slug: "letter-from-future",
    nameEn: "Letter From Future",
    nameBn: "ভবিষ্যতের আমির চিঠি",
    styleCategory: "scrapbook",
    descriptionEn: "Stationery postcard style featuring a personal reflection from your parallel self.",
    descriptionBn: "হাতে লেখা চিঠির আদলে ভবিষ্যতের সমান্তরাল আমির বার্তা।",
    config: { bgStart: "#F5EFE5", bgEnd: "#E7DAC6", cardBg: "rgba(255,252,246,0.95)", accent: "#B56D43", secondaryAccent: "#687B59", textPrimary: "#3F342B", textMuted: "#6F6052", border: "#B56D43", artKey: "mode-memories", layout: "letter" },
  },
  {
    slug: "the-road-not-taken",
    nameEn: "The Road Not Taken",
    nameBn: "যে পথে হাঁটা হয়নি",
    styleCategory: "vintage_film",
    descriptionEn: "35mm cinema still aesthetic with warm grain and golden subtitles.",
    descriptionBn: "ভিন্টেজ সিনেমার ফ্রেমে অজানা পথের গল্প।",
    config: { bgStart: "#1E1916", bgEnd: "#312822", cardBg: "rgba(40,33,28,0.92)", accent: "#E0A866", secondaryAccent: "#8B9D77", textPrimary: "#F7EFE4", textMuted: "#C7B8A5", border: "#E0A866", artKey: "chapter-primary", layout: "filmstrip" },
  },
  {
    slug: "my-first-turning-point",
    nameEn: "My First Turning Point",
    nameBn: "জীবনের প্রথম বাঁকবদল",
    styleCategory: "cinematic_dark",
    descriptionEn: "Spotlights the single early decision that sent ripples through decades.",
    descriptionBn: "প্রথম সেই সিদ্ধান্ত, যা বদলে দিয়েছিল পরবর্তী দশকগুলোর গতিপথ।",
    config: { bgStart: "#141322", bgEnd: "#2A1F3D", cardBg: "rgba(33,30,50,0.9)", accent: "#F5C478", secondaryAccent: "#8B5CF6", textPrimary: "#FAF8FF", textMuted: "#C4BDD8", border: "#F5C478", artKey: "chapter-school", layout: "classic" },
  },
  {
    slug: "village-to-city",
    nameEn: "Village to City",
    nameBn: "গ্রাম থেকে শহরের পথে",
    styleCategory: "warm_countryside",
    descriptionEn: "Golden rural sunrise blending into glowing metropolitan avenues.",
    descriptionBn: "সবুজ গ্রামের ভোর থেকে আলোকিত শহরের গল্প।",
    config: { bgStart: "#2A2118", bgEnd: "#1B1A30", cardBg: "rgba(35,30,38,0.9)", accent: "#E7A95C", secondaryAccent: "#687B59", textPrimary: "#FDF6EB", textMuted: "#CFC3B4", border: "#E7A95C", artKey: "hero-crossroads", layout: "split" },
  },
  {
    slug: "my-university-journey",
    nameEn: "My University Journey",
    nameBn: "আমার বিশ্ববিদ্যালয় অধ্যায়",
    styleCategory: "nostalgic_bangladesh",
    descriptionEn: "Red-brick campus twilight celebrating hall life, friendships, and discovery.",
    descriptionBn: "লাল ইটের ক্যাম্পাস, হল জীবন, আড্ডা আর তারুণ্যের স্মৃতি।",
    config: { bgStart: "#24171D", bgEnd: "#19182D", cardBg: "rgba(36,27,40,0.9)", accent: "#E07A5F", secondaryAccent: "#F5C478", textPrimary: "#FFF7F2", textMuted: "#D1BCC0", border: "#E07A5F", artKey: "chapter-university", layout: "editorial" },
  },
  {
    slug: "the-person-i-could-become",
    nameEn: "The Person I Could Become",
    nameBn: "যে মানুষটি আমি হতে পারি",
    styleCategory: "portrait_storytelling",
    descriptionEn: "Forward-looking horizon card designed for Simulate the Future journeys.",
    descriptionBn: "আগামীর সম্ভাবনাময় আমির প্রতিচ্ছবি।",
    config: { bgStart: "#111A24", bgEnd: "#1F223A", cardBg: "rgba(24,33,48,0.9)", accent: "#14B8A6", secondaryAccent: "#F5C478", textPrimary: "#F4FCFF", textMuted: "#AFC5D3", border: "#14B8A6", artKey: "mode-abroad", layout: "classic" },
  },
  {
    slug: "a-different-beginning",
    nameEn: "A Different Beginning",
    nameBn: "অন্যরকম এক শুরু",
    styleCategory: "warm_countryside",
    descriptionEn: "Earthy Memories theme celebrating an alternate birthplace and childhood.",
    descriptionBn: "অন্য কোনো গ্রাম বা শহরে নতুন করে শুরুর গল্প।",
    config: { bgStart: "#F5EFE5", bgEnd: "#E4D7C5", cardBg: "rgba(255,251,244,0.94)", accent: "#687B59", secondaryAccent: "#B56D43", textPrimary: "#3F342B", textMuted: "#6B5E51", border: "#687B59", artKey: "chapter-primary", layout: "editorial" },
  },
  {
    slug: "my-multiverse",
    nameEn: "My Multiverse",
    nameBn: "আমার মাল্টিভার্স",
    styleCategory: "futuristic_multiverse",
    descriptionEn: "Constellation map aesthetic celebrating all your parallel branches.",
    descriptionBn: "আপনার সব সমান্তরাল শাখার নক্ষত্রমানচিত্র।",
    config: { bgStart: "#0F1021", bgEnd: "#241942", cardBg: "rgba(26,24,48,0.9)", accent: "#8B5CF6", secondaryAccent: "#14B8A6", textPrimary: "#F6F4FF", textMuted: "#BBB5D8", border: "#8B5CF6", artKey: "hero-crossroads", layout: "chapters" },
  },
  {
    slug: "the-dream-i-followed",
    nameEn: "The Dream I Followed",
    nameBn: "যে স্বপ্নটার পিছু নিয়েছিলাম",
    styleCategory: "vintage_film",
    descriptionEn: "Warm golden-hour story frame for a childhood dream never abandoned.",
    descriptionBn: "শৈশবের সেই স্বপ্ন, যা কখনো হাতছাড়া করিনি।",
    config: { bgStart: "#221A17", bgEnd: "#2E2333", cardBg: "rgba(40,32,36,0.9)", accent: "#F5C478", secondaryAccent: "#B56D43", textPrimary: "#FFF8EF", textMuted: "#CFC1B8", border: "#F5C478", artKey: "chapter-college", layout: "filmstrip" },
  },
  {
    slug: "my-life-in-five-chapters",
    nameEn: "My Life in Five Chapters",
    nameBn: "পাঁচ অধ্যায়ে আমার গল্প",
    styleCategory: "minimal_editorial",
    descriptionEn: "Clean literary table-of-contents card summarizing five defining seasons.",
    descriptionBn: "বইয়ের সূচিপত্রের মতো পাঁচটি স্মরণীয় অধ্যায়।",
    config: { bgStart: "#F5EFE5", bgEnd: "#EDE4D6", cardBg: "rgba(255,253,249,0.95)", accent: "#3F342B", secondaryAccent: "#B56D43", textPrimary: "#2D241E", textMuted: "#6B5D52", border: "#B56D43", artKey: "chapter-midlife", layout: "chapters" },
  },
  {
    slug: "my-legacy",
    nameEn: "My Legacy",
    nameBn: "আমার উত্তরাধিকার",
    styleCategory: "nostalgic_bangladesh",
    descriptionEn: "Serene river-sunrise tribute to lifelong relationships, craft, and peace.",
    descriptionBn: "নদীর ভোরের শান্ত আলোয় আজীবনের স্মৃতি ও উত্তরাধিকার।",
    config: { bgStart: "#1F1D1A", bgEnd: "#2F2A22", cardBg: "rgba(42,38,31,0.92)", accent: "#F5C478", secondaryAccent: "#687B59", textPrimary: "#FBF5E9", textMuted: "#C8BCA8", border: "#F5C478", artKey: "chapter-legacy", layout: "letter" },
  },
];

export interface PublicRecapSanitizedPayload {
  displayName: string;
  universeName: string;
  origin: string;
  currentAge: number;
  currentLocation: string;
  chaptersCompleted: number;
  decisionsCount: number;
  archetypeTitle: string | null;
  headline: string;
  quote: string;
  templateSlug: string;
  locale: string;
  milestones: Array<{ age: number; title: string; summary: string }>;
  turningPoints: Array<{ age: number; eventTitle: string; choiceLabel: string }>;
  reflection: string;
  fictionalNotice: string;
}

/**
 * Explicitly constructs a sanitized public share object.
 * Strips all emails, user IDs, diary records, private flags, and real-life notes.
 */
export function sanitizeRecapForPublicShare(input: {
  characterName: string;
  hideName: boolean;
  anonymousMode: boolean;
  hidePrivateDetails: boolean;
  universeName: string;
  origin: string;
  currentAge: number;
  currentLocation: string;
  chaptersCompleted: number;
  decisionsCount: number;
  archetypeTitle: string | null;
  headline: string;
  quote: string;
  templateSlug: string;
  locale: "en" | "bn";
  milestones: Array<{ age: number; title: string; summary: string }>;
  turningPoints: Array<{ age: number; eventTitle: string; choiceLabel: string }>;
  reflection: string;
}): PublicRecapSanitizedPayload {
  const isAnon = input.anonymousMode || input.hideName;
  const displayName = isAnon
    ? input.locale === "bn"
      ? "একজন সমান্তরাল পথিক"
      : "A Parallel Traveler"
    : input.characterName.slice(0, 60);

  return {
    displayName,
    universeName: input.universeName.slice(0, 80),
    origin: input.hidePrivateDetails
      ? input.locale === "bn"
        ? "বাংলাদেশ"
        : "Bangladesh"
      : input.origin.slice(0, 80),
    currentAge: input.currentAge,
    currentLocation: input.hidePrivateDetails
      ? input.locale === "bn"
        ? "সমান্তরাল দিগন্ত"
        : "Parallel Horizon"
      : input.currentLocation.slice(0, 80),
    chaptersCompleted: input.chaptersCompleted,
    decisionsCount: input.decisionsCount,
    archetypeTitle: input.archetypeTitle,
    headline: input.headline.slice(0, 140),
    quote: input.quote.slice(0, 280),
    templateSlug: input.templateSlug,
    locale: input.locale,
    milestones: input.milestones.slice(0, 5).map((m) => ({
      age: m.age,
      title: m.title.slice(0, 100),
      summary: m.summary.slice(0, 200),
    })),
    turningPoints: input.turningPoints.slice(0, 5).map((t) => ({
      age: t.age,
      eventTitle: t.eventTitle.slice(0, 100),
      choiceLabel: t.choiceLabel.slice(0, 120),
    })),
    reflection: input.reflection.slice(0, 500),
    fictionalNotice:
      input.locale === "bn"
        ? "কাল্পনিক সিমুলেশন — ParallelLife-এর গল্প বাস্তব ভবিষ্যদ্বাণী নয়।"
        : "Fictional Simulation — ParallelLife stories are imaginative scenarios, not real predictions.",
  };
}
