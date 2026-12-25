"use client";

import React from "react";
import {
  DEFAULT_ANIME_CHARACTER,
  getLifeStageForAge,
  type AnimeCharacterConfig,
} from "@/domain/character/appearance";

interface AnimeCharacterProps {
  config?: Partial<AnimeCharacterConfig>;
  age?: number;
  size?: number;
  animate?: boolean;
  className?: string;
}

/**
 * Original layered SVG anime-inspired Bangladeshi character portrait.
 * Maintains consistent facial identity, skin tone, hair color, and accent across
 * Childhood, Teenage, Adult, and Elder life stages with subtle breathing & blinking.
 */
export function AnimeCharacter({
  config,
  age = 18,
  size = 140,
  animate = true,
  className = "",
}: AnimeCharacterProps) {
  const c: AnimeCharacterConfig = { ...DEFAULT_ANIME_CHARACTER, ...config };
  const stage = getLifeStageForAge(age);

  const headRadius = stage === "child" ? 31 : stage === "teen" ? 28 : 26;
  const shoulderWidth = stage === "child" ? 56 : stage === "teen" ? 68 : stage === "adult" ? 76 : 72;
  const eyeScale = stage === "child" ? 1.15 : stage === "teen" ? 1.05 : 0.96;
  const hairShade = stage === "elder" ? "#B8BCC8" : c.hairColor;

  const outfitPrimary =
    c.clothingStyle === "school_uniform"
      ? "#E8EEF8"
      : c.clothingStyle === "panjabi"
      ? "#2C3D63"
      : c.clothingStyle === "sharee_salwar"
      ? "#7A3B5E"
      : c.clothingStyle === "modern_blazer"
      ? "#1F2438"
      : "#3A315A";

  const outfitAccent = c.accentColor || "#F2C879";

  return (
    <svg
      width={size}
      height={Math.round(size * 1.18)}
      viewBox="0 0 120 142"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${animate ? "anime-breath" : ""} ${className}`}
      aria-label={`Anime character at age ${age}`}
    >
      <defs>
        <radialGradient id="animeAura" cx="50%" cy="38%" r="52%">
          <stop offset="0%" stopColor={outfitAccent} stopOpacity="0.32" />
          <stop offset="100%" stopColor={outfitAccent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="animeHairGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hairShade} />
          <stop offset="100%" stopColor="#12101A" stopOpacity="0.88" />
        </linearGradient>
      </defs>

      {/* Soft cinematic rim backlight */}
      <circle cx="60" cy="58" r="50" fill="url(#animeAura)" />

      {/* Back Hair (for longer styles) */}
      {(c.hairStyle === "long" || c.hairStyle === "braid") && (
        <path
          d={
            c.hairStyle === "braid"
              ? "M36 52 C28 74 30 96 36 112 C42 114 48 106 46 84 Z M84 52 C92 74 90 96 84 112 C78 114 72 106 74 84 Z"
              : "M31 48 C27 72 28 96 35 110 L85 110 C92 96 93 72 89 48 Z"
          }
          fill={hairShade}
          className={animate ? "anime-hair-sway" : ""}
        />
      )}

      {/* Shoulders & Clothing */}
      <path
        d={`M${60 - shoulderWidth / 2} 142 C${60 - shoulderWidth / 2} 106 ${60 - 18} 96 60 96 C${60 + 18} 96 ${60 + shoulderWidth / 2} 106 ${60 + shoulderWidth / 2} 142 Z`}
        fill={outfitPrimary}
        stroke={outfitAccent}
        strokeOpacity="0.35"
        strokeWidth="1.4"
      />

      {/* Collar / Scarf / Dupatta Accent */}
      {c.clothingStyle === "panjabi" ? (
        <path d="M54 96 L60 122 L66 96" stroke={outfitAccent} strokeWidth="2.4" strokeLinecap="round" />
      ) : c.clothingStyle === "sharee_salwar" ? (
        <path d="M40 105 C50 116 70 116 80 105" stroke={outfitAccent} strokeWidth="3.2" strokeLinecap="round" />
      ) : c.clothingStyle === "modern_blazer" ? (
        <path d="M50 96 L60 118 L70 96" fill="#E8EBF5" stroke="#141322" strokeWidth="1.4" />
      ) : (
        <path d="M48 98 C54 106 66 106 72 98" stroke={outfitAccent} strokeOpacity="0.7" strokeWidth="2" />
      )}

      {/* Neck */}
      <rect x="53" y="80" width="14" height="20" rx="6" fill={c.skinTone} />
      <path d="M53 84 Q60 90 67 84" fill="#000000" fillOpacity="0.14" />

      {/* Ears */}
      <circle cx={60 - headRadius + 1} cy="60" r="5" fill={c.skinTone} />
      <circle cx={60 + headRadius - 1} cy="60" r="5" fill={c.skinTone} />

      {/* Face (softer roundness for child, sharper chin for adult) */}
      <path
        d={
          stage === "child"
            ? `M${60 - headRadius} 55 C${60 - headRadius} 30 ${60 + headRadius} 30 ${60 + headRadius} 55 C${60 + headRadius} 76 72 86 60 88 C48 86 ${60 - headRadius} 76 ${60 - headRadius} 55 Z`
            : `M${60 - headRadius} 54 C${60 - headRadius} 28 ${60 + headRadius} 28 ${60 + headRadius} 54 C${60 + headRadius - 1} 74 70 86 60 90 C50 86 ${60 - headRadius + 1} 74 ${60 - headRadius} 54 Z`
        }
        fill={c.skinTone}
      />

      {/* Warm subtle blush */}
      <ellipse cx="44" cy="69" rx="5.5" ry="2.6" fill="#E07A5F" fillOpacity="0.22" />
      <ellipse cx="76" cy="69" rx="5.5" ry="2.6" fill="#E07A5F" fillOpacity="0.22" />

      {/* Expressive Anime Eyes */}
      <g className={animate ? "anime-blink" : ""}>
        <g transform={`translate(49, 60) scale(${eyeScale})`}>
          <ellipse cx="0" cy="0" rx="5.2" ry="6.2" fill="#FFFFFF" />
          <ellipse cx="0" cy="0.6" rx="3.4" ry="4.4" fill="#2A203E" />
          <circle cx="-1.3" cy="-1.6" r="1.4" fill="#FFFFFF" />
          <path d="M-6 -4.5 Q0 -8.2 6 -4.2" stroke={hairShade} strokeWidth="2.1" strokeLinecap="round" fill="none" />
        </g>
        <g transform={`translate(71, 60) scale(${eyeScale})`}>
          <ellipse cx="0" cy="0" rx="5.2" ry="6.2" fill="#FFFFFF" />
          <ellipse cx="0" cy="0.6" rx="3.4" ry="4.4" fill="#2A203E" />
          <circle cx="-1.3" cy="-1.6" r="1.4" fill="#FFFFFF" />
          <path d="M-6 -4.2 Q0 -8.2 6 -4.5" stroke={hairShade} strokeWidth="2.1" strokeLinecap="round" fill="none" />
        </g>
      </g>

      {/* Optional subtle glasses for elder */}
      {stage === "elder" && (
        <g stroke="#F2C879" strokeWidth="1.4" fill="none" opacity="0.85">
          <circle cx="49" cy="60" r="8" />
          <circle cx="71" cy="60" r="8" />
          <line x1="57" y1="60" x2="63" y2="60" />
        </g>
      )}

      {/* Subtle nose & warm gentle smile */}
      <path d="M60 66 L59 71" stroke="#5A3928" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M54 76 Q60 80.5 66 76" stroke="#6E3B31" strokeWidth="1.7" strokeLinecap="round" fill="none" />

      {/* Front Hair / Bangs */}
      <g className={animate ? "anime-hair-sway" : ""}>
        <path
          d={
            c.hairStyle === "side_part"
              ? `M${60 - headRadius - 2} 54 C${60 - headRadius - 4} 22 ${60 + headRadius + 4} 22 ${60 + headRadius + 2} 54 C84 42 74 36 62 46 C50 38 42 40 ${60 - headRadius - 2} 54 Z`
              : c.hairStyle === "wavy"
              ? `M${60 - headRadius - 3} 56 C${60 - headRadius - 6} 18 ${60 + headRadius + 6} 18 ${60 + headRadius + 3} 56 Q78 38 68 48 Q60 36 52 49 Q42 38 ${60 - headRadius - 3} 56 Z`
              : `M${60 - headRadius - 2} 54 C${60 - headRadius - 3} 20 ${60 + headRadius + 3} 20 ${60 + headRadius + 2} 54 L80 42 L70 50 L60 39 L50 51 L41 42 Z`
          }
          fill="url(#animeHairGrad)"
        />
        {/* Anime golden highlight arc on hair */}
        <path
          d="M44 36 Q60 30 76 36"
          stroke={outfitAccent}
          strokeOpacity="0.32"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
}
