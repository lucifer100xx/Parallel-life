import type { AmbientPreset } from "@/lib/ambient-audio";

export type ParticlePreset =
  | "dust_sunlight"
  | "rain"
  | "clouds_sky"
  | "leaves_breeze"
  | "city_fireflies"
  | "fog_morning";

export type CameraMotion = "zoom_in" | "pan_right" | "pan_left" | "drift";

export interface SceneAssetDefinition {
  key: string;
  imagePath: string;
  category: string;
  minAge: number;
  maxAge: number;
  particlePreset: ParticlePreset;
  cameraMotion: CameraMotion;
  ambientPreset: AmbientPreset;
  lightingGradient: string;
  tags: string[];
}

export const CURATED_SCENE_LIBRARY: Record<string, SceneAssetDefinition> = {
  "hero-crossroads": {
    key: "hero-crossroads",
    imagePath: "/images/art/hero-crossroads.jpg",
    category: "crossroads",
    minAge: 0,
    maxAge: 90,
    particlePreset: "dust_sunlight",
    cameraMotion: "zoom_in",
    ambientPreset: "reveal",
    lightingGradient: "linear-gradient(180deg, rgba(20,19,34,0.35) 0%, rgba(20,19,34,0.18) 45%, rgba(20,19,34,0.92) 100%)",
    tags: ["crossroads", "village", "dhaka", "parallel"],
  },
  "chapter-childhood": {
    key: "chapter-childhood",
    imagePath: "/images/art/chapter-childhood.jpg",
    category: "rural_childhood",
    minAge: 0,
    maxAge: 11,
    particlePreset: "dust_sunlight",
    cameraMotion: "pan_right",
    ambientPreset: "village",
    lightingGradient: "linear-gradient(180deg, rgba(35,22,14,0.28) 0%, rgba(20,19,34,0.15) 45%, rgba(20,19,34,0.94) 100%)",
    tags: ["village", "childhood", "pond", "mango", "family", "pilot", "sky"],
  },
  "chapter-primary": {
    key: "chapter-primary",
    imagePath: "/images/art/chapter-primary.jpg",
    category: "village_school",
    minAge: 6,
    maxAge: 12,
    particlePreset: "leaves_breeze",
    cameraMotion: "pan_left",
    ambientPreset: "village",
    lightingGradient: "linear-gradient(180deg, rgba(26,22,18,0.26) 0%, rgba(20,19,34,0.18) 45%, rgba(20,19,34,0.94) 100%)",
    tags: ["school", "friends", "cricket", "bicycle", "primary", "village"],
  },
  "chapter-school": {
    key: "chapter-school",
    imagePath: "/images/art/chapter-school.jpg",
    category: "first_computer_study",
    minAge: 10,
    maxAge: 18,
    particlePreset: "rain",
    cameraMotion: "zoom_in",
    ambientPreset: "rain",
    lightingGradient: "linear-gradient(180deg, rgba(16,18,36,0.35) 0%, rgba(20,19,34,0.2) 45%, rgba(20,19,34,0.95) 100%)",
    tags: ["programming", "coding", "computer", "exam", "ssc", "study", "monsoon", "night"],
  },
  "chapter-college": {
    key: "chapter-college",
    imagePath: "/images/art/chapter-college.jpg",
    category: "college_life",
    minAge: 16,
    maxAge: 20,
    particlePreset: "dust_sunlight",
    cameraMotion: "pan_right",
    ambientPreset: "city",
    lightingGradient: "linear-gradient(180deg, rgba(36,24,18,0.3) 0%, rgba(20,19,34,0.22) 45%, rgba(20,19,34,0.94) 100%)",
    tags: ["college", "hsc", "admission", "friends", "tea", "youth"],
  },
  "chapter-university": {
    key: "chapter-university",
    imagePath: "/images/art/chapter-university.jpg",
    category: "university_campus",
    minAge: 19,
    maxAge: 25,
    particlePreset: "city_fireflies",
    cameraMotion: "drift",
    ambientPreset: "night",
    lightingGradient: "linear-gradient(180deg, rgba(22,16,42,0.35) 0%, rgba(20,19,34,0.2) 45%, rgba(20,19,34,0.95) 100%)",
    tags: ["university", "campus", "hall", "research", "freelancing", "club", "dream"],
  },
  "chapter-career": {
    key: "chapter-career",
    imagePath: "/images/art/chapter-career.jpg",
    category: "dhaka_career",
    minAge: 23,
    maxAge: 45,
    particlePreset: "city_fireflies",
    cameraMotion: "zoom_in",
    ambientPreset: "city",
    lightingGradient: "linear-gradient(180deg, rgba(16,18,36,0.38) 0%, rgba(20,19,34,0.22) 45%, rgba(20,19,34,0.95) 100%)",
    tags: ["career", "dhaka", "office", "startup", "business", "entrepreneur", "software", "city"],
  },
  "mode-abroad": {
    key: "mode-abroad",
    imagePath: "/images/art/mode-abroad.jpg",
    category: "overseas_horizon",
    minAge: 19,
    maxAge: 65,
    particlePreset: "clouds_sky",
    cameraMotion: "pan_right",
    ambientPreset: "reveal",
    lightingGradient: "linear-gradient(180deg, rgba(14,22,38,0.32) 0%, rgba(20,19,34,0.2) 45%, rgba(20,19,34,0.94) 100%)",
    tags: ["abroad", "pilot", "aviation", "travel", "scholarship", "global", "overseas"],
  },
  "mode-memories": {
    key: "mode-memories",
    imagePath: "/images/art/mode-memories.jpg",
    category: "memories_reflection",
    minAge: 0,
    maxAge: 90,
    particlePreset: "dust_sunlight",
    cameraMotion: "drift",
    ambientPreset: "village",
    lightingGradient: "linear-gradient(180deg, rgba(34,24,16,0.35) 0%, rgba(20,19,34,0.2) 45%, rgba(20,19,34,0.95) 100%)",
    tags: ["memories", "creative", "writing", "art", "reflection", "family"],
  },
  "chapter-midlife": {
    key: "chapter-midlife",
    imagePath: "/images/art/chapter-midlife.jpg",
    category: "adult_family_life",
    minAge: 34,
    maxAge: 60,
    particlePreset: "fog_morning",
    cameraMotion: "pan_left",
    ambientPreset: "village",
    lightingGradient: "linear-gradient(180deg, rgba(32,25,18,0.3) 0%, rgba(20,19,34,0.2) 45%, rgba(20,19,34,0.95) 100%)",
    tags: ["midlife", "family", "balance", "home", "adult", "mentor"],
  },
  "chapter-legacy": {
    key: "chapter-legacy",
    imagePath: "/images/art/chapter-legacy.jpg",
    category: "river_legacy",
    minAge: 55,
    maxAge: 95,
    particlePreset: "fog_morning",
    cameraMotion: "zoom_in",
    ambientPreset: "reveal",
    lightingGradient: "linear-gradient(180deg, rgba(30,24,18,0.3) 0%, rgba(20,19,34,0.22) 45%, rgba(20,19,34,0.95) 100%)",
    tags: ["legacy", "retirement", "river", "peace", "reflection"],
  },
};

export function resolveSceneAsset(options: {
  illustrationKey?: string | null;
  tags?: string[];
  age?: number;
  location?: string;
}): SceneAssetDefinition {
  if (options.illustrationKey && CURATED_SCENE_LIBRARY[options.illustrationKey]) {
    return CURATED_SCENE_LIBRARY[options.illustrationKey];
  }

  const lowerTags = (options.tags || []).map((t) => t.toLowerCase());
  const loc = (options.location || "").toLowerCase();

  if (
    lowerTags.some((t) => ["abroad", "overseas", "pilot", "aviation", "global"].includes(t)) ||
    /\b(london|toronto|berlin|tokyo|new york|abroad|uk|canada|germany)\b/i.test(loc)
  ) {
    return CURATED_SCENE_LIBRARY["mode-abroad"];
  }
  if (lowerTags.some((t) => ["programming", "coding", "computer", "exam", "rain"].includes(t)) && (options.age ?? 15) <= 19) {
    return CURATED_SCENE_LIBRARY["chapter-school"];
  }

  const age = options.age ?? 18;
  if (age <= 7) return CURATED_SCENE_LIBRARY["chapter-childhood"];
  if (age <= 11) return CURATED_SCENE_LIBRARY["chapter-primary"];
  if (age <= 16) return CURATED_SCENE_LIBRARY["chapter-school"];
  if (age <= 19) return CURATED_SCENE_LIBRARY["chapter-college"];
  if (age <= 24) return CURATED_SCENE_LIBRARY["chapter-university"];
  if (age <= 37) return CURATED_SCENE_LIBRARY["chapter-career"];
  if (age <= 58) return CURATED_SCENE_LIBRARY["chapter-midlife"];
  return CURATED_SCENE_LIBRARY["chapter-legacy"];
}

export function pickCompositeRevealScenes(options: {
  settlementType: string;
  tags: string[];
  finalLocation: string;
}): [SceneAssetDefinition, SceneAssetDefinition, SceneAssetDefinition] {
  const left =
    options.settlementType === "CITY"
      ? CURATED_SCENE_LIBRARY["chapter-primary"]
      : CURATED_SCENE_LIBRARY["chapter-childhood"];

  const hasTech = options.tags.some((t) => ["programming", "coding", "tech", "computer"].includes(t));
  const mid = hasTech
    ? CURATED_SCENE_LIBRARY["chapter-school"]
    : CURATED_SCENE_LIBRARY["chapter-university"];

  const wentAbroad =
    options.tags.some((t) => ["abroad", "pilot", "aviation", "global"].includes(t)) ||
    !/bangladesh|dhaka|sylhet|chattogram|rajshahi|khulna|barishal|rangpur|mymensingh/i.test(
      options.finalLocation
    );
  const right = wentAbroad
    ? CURATED_SCENE_LIBRARY["mode-abroad"]
    : CURATED_SCENE_LIBRARY["chapter-career"];

  return [left, mid, right];
}
