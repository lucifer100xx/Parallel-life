# EVENT_SCHEMA.md — ParallelLife Versioned Event Schema

Every simulation event is defined using a strict Zod schema (`src/domain/events/schema.ts`) and persisted in PostgreSQL (`event_definitions` + `event_versions`).

## Event Structure
- `code` (string, unique stable slug, e.g. `ch1_eid_grandparents`)
- `chapter` (1–8, matching Early Childhood through Retirement & Legacy)
- `minAge` / `maxAge` (integer, `0 <= minAge <= maxAge <= 100`)
- `periodStartYear` / `periodEndYear` (integer, historical era guard so modern tech never appears in earlier decades)
- `category` (`childhood | education | campus | career | culture | challenge | relationship | milestone | family | reflection`)
- `emotionalTone` (`nostalgic | hopeful | tense | reflective | celebratory | bittersweet | inspiring`)
- `illustrationKey` (mapped to same-origin artwork under `/images/art/`)
- `titleEn` / `titleBn` (required non-empty natural bilingual titles)
- `descriptionEn` / `descriptionBn` (required emotional bilingual narratives)
- `locationConstraints` (`settlementTypes?`, `divisions?`, `country?`)
- `eligibilityConditions` (`minAttributes?`, `maxAttributes?`, `requiredFlags?`, `excludedFlags?`, `requiredSkills?`, `modes?`)
- `prerequisites` (array of prior event codes)
- `tags` (string array for theme matching and butterfly triggers)
- `choices` (2 to 5 meaningful choices), each containing:
  - `id`, `labelEn`, `labelBn`, `outcomeEn`, `outcomeBn`
  - `attributeDeltas` (bounded deltas across the 10 fictional dimensions)
  - `financialDelta` (`monthlyIncomeBdt?`, `monthlyExpenseBdt?`, `savingsBdt?`)
  - `addSkills?`, `setFlags?`, `locationChange?`, `isTurningPoint?`
  - `milestone?` (`titleEn`, `titleBn`, `summaryEn`, `summaryBn`, `category`)
  - `relationshipDelta?` (`name`, `role`, `closenessDelta`, `notesEn`, `notesBn`)
  - `delayedEffects?` (Butterfly Effect triggers firing at a future age with explainable bilingual reason)
  - `followUpEventCode?` (optional chained event validated by `npm run validate:events`)
- `uncertaintyModel?` (optional variance bounds for seeded deterministic outcomes)

## Automated Validation (`npm run validate:events`)
Checks every event for:
1. Duplicate `code` IDs
2. Missing Bangla or English translations
3. Invalid age ranges or chapter-age mismatches
4. Invalid historical period ranges
5. Broken `followUpEventCode` or `prerequisites` references
6. Invalid attribute keys or extreme effect values
7. Unreachable events (circular prerequisites or impossible eligibility)
8. Choice count outside 2..5
