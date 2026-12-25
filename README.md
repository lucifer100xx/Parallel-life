# ParallelLife

**One life. Infinite possibilities.**  
*জীবনটা অন্য পথে গেলে কেমন হতো?*

ParallelLife is a public, bilingual (Bangla & English), cloud-hosted interactive life simulation and alternate reality platform deeply inspired by Bangladeshi culture, nostalgia, education, family life, and everyday realities.

> **Disclaimer:** All ParallelLife scenarios, outcomes, attributes, archetypes, and financial projections are **fictional interactive storytelling**. They do not predict actual futures, diagnose personality, evaluate human worth, or determine what would truly have happened in the past.

## Core Capabilities
- **5 Experience Modes**: Rewrite the Past, Simulate the Future, Create a New Life, Parallel Universes, and Real-Life Private Diary.
- **8 Complete Life Chapters**: Early Childhood (0–5) through Retirement & Legacy (60+).
- **300+ Validated Bilingual Bangladeshi Events**: Historically grounded by birth year with Butterfly Effect delayed consequences.
- **Multiverse & Simulation Lab**: Branch from any decision, explore via zoomable React Flow canvas or accessible list, compare universes side-by-side, and model customizable BDT what-if scenarios.
- **Life Reveal, Life Wrapped & 20-Template Share Studio**: Cinematic recaps with exact-dimension PNG downloads (`1080×1920`, `1080×1350`, `1080×1080`, `1920×1080`), full Bengali typography, opt-in anonymized public links, QR codes, Friend Challenges, and Explore Gallery.
- **Guest Mode + Full Accounts + Admin Panel**: Instant play without registration, transactional guest-to-account migration, private diary & Life Museum, role-protected Admin Panel, and optional consent-gated AI storytelling adapter.

## Local Development
```bash
cp .env.example .env
npm install
npx prisma migrate deploy
npx tsx prisma/seed.ts
npm run dev
```

## Documentation
- [AGENTS.md](./AGENTS.md) — Engineering conventions & security boundaries
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design & data flow
- [ROADMAP.md](./ROADMAP.md) — Implementation phases
- [PROGRESS.md](./PROGRESS.md) — Live implementation & test status
- [EVENT_SCHEMA.md](./EVENT_SCHEMA.md) — Event catalog specification
- [SECURITY.md](./SECURITY.md) — Security & privacy architecture
- [TESTING.md](./TESTING.md) — Automated test suites
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Docker, VPS, backup & rollback guide
