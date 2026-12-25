export type CharacterLifeStage = "child" | "teen" | "adult" | "elder";

export type GenderPresentation = "neutral" | "masculine" | "feminine";
export type HairStyle = "short" | "wavy" | "long" | "braid" | "side_part";
export type ClothingStyle = "casual" | "school_uniform" | "panjabi" | "sharee_salwar" | "modern_blazer";

export interface AnimeCharacterConfig {
  presentation: GenderPresentation;
  hairStyle: HairStyle;
  skinTone: string;
  hairColor: string;
  clothingStyle: ClothingStyle;
  accentColor: string;
}

export const DEFAULT_ANIME_CHARACTER: AnimeCharacterConfig = {
  presentation: "neutral",
  hairStyle: "short",
  skinTone: "#D8A67C",
  hairColor: "#1B1926",
  clothingStyle: "casual",
  accentColor: "#F2C879",
};

export const SKIN_TONES = [
  { id: "#F0C8A0", labelEn: "Fair Warm", labelBn: "হালকা উজ্জ্বল" },
  { id: "#D8A67C", labelEn: "Golden Wheat", labelBn: "সোনালি শ্যামলা" },
  { id: "#BC8257", labelEn: "Warm Bronze", labelBn: "শ্যামলা" },
  { id: "#94613C", labelEn: "Rich Amber", labelBn: "গাঢ় শ্যামলা" },
];

export const HAIR_COLORS = [
  { id: "#1B1926", labelEn: "Jet Black" },
  { id: "#2E2322", labelEn: "Dark Espresso" },
  { id: "#4A3631", labelEn: "Soft Chestnut" },
];

export const CLOTHING_OPTIONS: Array<{ id: ClothingStyle; en: string; bn: string }> = [
  { id: "casual", en: "Everyday Casual", bn: "সাধারণ পোশাক" },
  { id: "school_uniform", en: "School / Campus", bn: "স্কুল / ক্যাম্পাস" },
  { id: "panjabi", en: "Traditional Panjabi", bn: "পাঞ্জাবি" },
  { id: "sharee_salwar", en: "Salwar / Sharee", bn: "সালোয়ার / শাড়ি" },
  { id: "modern_blazer", en: "Modern Dhaka Work", bn: "আধুনিক ফর্মাল" },
];

export function getLifeStageForAge(age: number): CharacterLifeStage {
  if (age <= 12) return "child";
  if (age <= 20) return "teen";
  if (age <= 54) return "adult";
  return "elder";
}
