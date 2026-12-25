# AGENTS.md — ParallelLife Engineering Guidelines

## Mission & Product Integrity
ParallelLife ("One life. Infinite possibilities.") is a public, multi-user, bilingual (Bangla & English) interactive life simulation and alternate reality web application rooted in Bangladeshi culture and everyday life. Every scenario is explicitly presented as **fictional storytelling**—never a real-world prediction, personality diagnosis, or measure of human worth.

## Architecture Boundaries
- **Modular Monolith**: Next.js (App Router) + React + TypeScript + PostgreSQL (Prisma ORM).
- **Domain Separation**:
  - `src/domain/simulation/`: Pure, framework-agnostic TypeScript simulation rules, seeded PRNG, eligibility evaluation, butterfly effect scheduler, archetype engine, comparison logic, and financial lab assumptions. Never import React, Next.js, or Prisma here.
  - `src/domain/events/`: Zod-validated, versioned event schema, validator CLI, and 300+ bilingual Bangladeshi event catalog across 8 life chapters.
  - `src/domain/recap/`: Share Studio 20-template definitions, sanitization rules for public shares, and Life Wrapped slide builder.
  - `src/lib/`: Infrastructure adapters — Prisma client (`db.ts`), authentication & guest sessions (`auth.ts`), rate limiting (`rate-limit.ts`), structured logging (`logger.ts`), S3/local media storage (`storage.ts`), optional AI adapter (`ai.ts`).
  - `src/app/api/`: Validated, server-authoritative REST endpoints enforcing authentication, ownership, idempotency, and transactions.
  - `src/app/` & `src/components/`: UI rendering, bilingual i18n context, Midnight & Memories themes, React Flow canvas, Recharts visualizations, Canvas 2D PNG export renderer.

## Security & Privacy Rules
- Never trust client-submitted simulation state, attributes, ownership IDs, or admin flags.
- Enforce ownership (`userId` or `guestSessionId`) on every character, universe, node, recap, media asset, and diary query.
- Keep `Journal` (real-life diary) and `isRealLife` baseline data strictly isolated from public shares and simulated timelines.
- Never allow administrators unrestricted browsing of private user diaries.
- Hash all session tokens and passwords (`scrypt` + per-user salt; SHA-256 for opaque session tokens).
- Never log passwords, session tokens, private diary text, or sensitive AI prompts.
- Validate all file uploads by magic bytes, MIME allowlist, and size limit (5 MB max).

## Testing & Verification Workflow
Before marking any phase complete:
1. `npm run typecheck`
2. `npm run lint`
3. `npm run validate:events`
4. `npm run test:unit`
5. `npm run test:integration`
6. `npm run test:security`
7. `npm run build`
8. `npm run test:e2e` (against running server)
9. Update `PROGRESS.md` with actual executed results (never fabricate results).
