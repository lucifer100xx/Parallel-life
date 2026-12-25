# ParallelLife

**One life. Infinite possibilities.**  
*জীবনটা অন্য পথে গেলে কেমন হতো?*

ParallelLife is a public, cloud-hosted, interactive Bangladeshi life storytelling web application that plays like a personalized animated short film. Users can speak naturally in **Bengali (বাংলা)**, **English**, or **Banglish**, make preset or custom decisions across meaningful life chapters, branch any turning point, experience a 5-scene animated Final Life Reveal, and download high-resolution Bangla/English posters (and animated WebM recaps) for social sharing.

> **Disclaimer:** Every ParallelLife scenario, consequence, archetype, and poster is **fictional interactive storytelling**—never a real-world prediction, personality diagnosis, or judgment of human worth.

---

## Core Experience
- **No Paid AI Required**: Works 100% end-to-end on localhost and in production with `AI_PROVIDER="none"` using our curated 353-event bilingual Bangladeshi library, deterministic Banglish NLU parser, dynamic rule-based Story Director, and layered cinematic artwork engine. Optional LLM enhancement activates automatically only when `AI_PROVIDER` and `AI_API_KEY` are configured.
- **3 Experience Modes**: *Rewrite My Past*, *Explore My Future*, and *Start a New Life*.
- **Automatic Banglish Understanding**: Understands Bengali, English, Banglish (`"Choto belay grame boro hoici"`, `"Amar iccha chilo pilot hoite"`, `"Age theke coding sikha uchit chilo"`), mixed inputs, and asks clarifying questions when genuinely ambiguous.
- **Cinematic Scene Player**: Slow Ken-Burns camera zoom/pan, pointer parallax, lightweight HTML5 Canvas atmospheric particles (rain, sunlit dust, clouds, fog, leaves, city fireflies), reduced-motion & pause controls, and optional muted-by-default procedural Web Audio soundscapes.
- **Animated 5-Scene Final Life Reveal & Share Studio**: Personalized panoramic composite artwork stitching childhood origin, turning point, and alternate adult horizon, with exact-dimension PNG downloads (`1080×1920`, `1080×1350`, `1080×1080`, `1920×1080`), animated WebM video export, and opt-in sanitized public share links.

---

## Exact Localhost Startup Commands

### Prerequisites
- **Node.js 20+** (verified on Node 26)
- **PostgreSQL 15+** (verified on PostgreSQL 18; `pg_ctl` / `psql` installed)

### 1. First-Time Setup
```bash
# 1. Install dependencies
npm install

# 2. Copy environment configuration (if .env does not already exist)
cp .env.example .env
# Ensure DATABASE_URL points to your local PostgreSQL instance.
# Leave AI_PROVIDER="none" and AI_API_KEY="" to run with the built-in rule-based engine.

# 3. Start local PostgreSQL (.pgdata on port 55432 if present, or verify DATABASE_URL)
npm run db:start

# 4. Generate Prisma client, apply migrations, and seed 353 bilingual events + 20 share templates
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 2. Run Locally in Development Mode
`npm run dev` automatically runs `npm run db:start` (`predev`) to ensure local PostgreSQL is up before starting Next.js:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 3. Run Locally in Production Mode
```bash
npm run build
npm run start
```
(Or stop the local `.pgdata` PostgreSQL instance cleanly later with `npm run db:stop`.)

### 4. Verify Health & Run Automated Test Suites
```bash
# Check live health endpoint (returns DB latency, 353 published events, 20 active templates)
curl http://localhost:3000/api/health

# Typecheck, lint, and event catalog validation
npm run typecheck
npm run lint
npm run validate:events

# Unit (incl. Banglish NLU), PostgreSQL Integration, and Security tests
npm run test

# Full Desktop (1440x900) + Mobile (390x844) Browser E2E Suite (with server running on :3000)
npm run test:e2e
```

---

## Documentation
- [AGENTS.md](./AGENTS.md) — Engineering conventions & security boundaries
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design & data flow
- [ROADMAP.md](./ROADMAP.md) — Implementation phases
- [PROGRESS.md](./PROGRESS.md) — Live implementation & actual test results
- [EVENT_SCHEMA.md](./EVENT_SCHEMA.md) — Event catalog specification
- [SECURITY.md](./SECURITY.md) — Security & privacy architecture
- [TESTING.md](./TESTING.md) — Automated test suites
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Docker, VPS, backup & rollback guide
