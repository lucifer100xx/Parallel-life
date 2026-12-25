# CHANGELOG.md

## [3.0.0] - 2026-12-25
### Added & Changed — Cinematic Anime Edition
- Applied exact Cinematic Anime palette (`#10111D`, `#211A35`, `#8B5CF6`, `#F2C879`, `#7292CE`) with anime color grading and subtle character/environment keyframes.
- Added **10 Trending "What If" Scenario Cards** (`src/domain/scenarios/catalog.ts`, `POST /api/scenarios/start`), **Daily What If**, **Surprise Me**, **Flashback Mode (Nostalgia Edition)**, and **Journey Lengths** (*Quick: 5*, *Full: 12*, *Deep: 20*).
- Added **Personalized Anime Character System** (`src/domain/character/appearance.ts`, `src/components/anime/AnimeCharacter.tsx`) evolving naturally across childhood, teen, adult, and elder stages with subtle breathing, blinking, and hair sway.
- Added **TypewriterSubtitle** narration (click to reveal instantly) in Story Player and downloadable anime stationery **Letter From Another Universe** (`src/components/anime/UniverseLetterCard.tsx`) in Final Life Reveal.
- Expanded Banglish NLU patterns (`kortam`, `hoito`, `kmn`, `suru`, `onno subject`).
- Verified 59-route production build, 21 Vitest tests, 353 bilingual events, and full Desktop & Mobile Playwright E2E suite without paid AI APIs.

## [2.0.0] - 2026-12-25
### Changed — Major Product Redesign (Cinematic Interactive Short-Film Experience)
- Simplified primary navigation and landing page around 3 core story modes (*Rewrite My Past*, *Explore My Future*, *Start a New Life*) with zero dashboard clutter.
- Replaced multi-field character creation with a 7-question conversational introduction featuring automatic **Banglish, Bengali, English, and mixed-language understanding** (`src/domain/nlu/banglish.ts`, `POST /api/nlu/parse`) and independent story output language selection (`বাংলা` / `English` / `Banglish`).
- Added reusable **Cinematic Scene Player** (`CinematicScenePlayer`) with slow Ken-Burns camera motion, pointer parallax, lightweight Canvas atmospheric effects (rain, sunlit dust, clouds, morning fog, leaves, city fireflies), pause/reduced-motion/skip controls, and optional muted-by-default procedural Web Audio soundscapes.
- Implemented **Dynamic Contextual Story Director** (`src/lib/story-director.ts`, `/api/universes/[id]/custom-decision`) with 10-beat 5–10 minute pacing, meaningful age jumps, personalized consequence scenes, time-jump transitions, and `"Write your own decision"` custom inputs with safety & clarification checks.
- Simplified branching into an accessible Decision History drawer inside the story player.
- Rebuilt **Final Life Reveal** into a skippable, replayable 5-scene animated closing sequence culminating in a live panoramic **Composite Life Artwork** blending childhood origin, pivotal turning point, and alternate adult horizon.
- Added multi-world composite poster rendering and animated WebM video export (`renderAnimatedRecapWebmBlob`) alongside exact-dimension PNG downloads in Share Studio.

## [1.0.0] - 2026-12-25
### Added
- Initial full-stack ParallelLife platform (Next.js 16, PostgreSQL/Prisma 28 models, 353 validated bilingual Bangladeshi events, auth/guest migration, Share Studio 20 templates, Admin Console, and test suites).
