# ARCHITECTURE.md — ParallelLife System Architecture

## High-Level Topology
ParallelLife is a modular monolith built with Next.js App Router, React 19, TypeScript, Tailwind CSS, and PostgreSQL via Prisma ORM.

```
[Browser Client (Mobile-first PWA-free SPA/SSR)]
  ├── Midnight (#141322) & Memories (#F5EFE5) Themes
  ├── Bilingual UI (Bangla + English, Noto Sans Bengali)
  ├── Story Novel Mode, React Flow Multiverse Canvas, Recharts Lab
  └── Share Studio (20 Templates, Exact-Dimension Canvas 2D PNG Export)
        │ HTTPS / Cookies (HttpOnly Session & Guest Tokens)
        ▼
[Next.js App Router Server]
  ├── Security Middleware (CSP, X-Frame-Options, Request Correlation ID)
  ├── Auth & Guest Layer (scrypt, DB Sessions, Transactional Migration)
  ├── Server-Authoritative API Handlers (/api/*) with Zod + Rate Limiter
  ├── Pure Domain Engine (src/domain/*)
  │     ├── Seeded Deterministic PRNG & State Progression
  │     ├── Butterfly Effect Delayed Trigger Engine
  │     ├── 300+ Validated Bilingual Event Catalog (8 Chapters)
  │     └── Sanitized Recap & Public Share Pipeline
  ├── Optional AI Story Adapter (Server-only, Consent-gated, Fallback-safe)
  └── Storage Adapter (Local ./uploads or S3-compatible Bucket)
        │ Prisma ORM (Transactions + Idempotency Keys)
        ▼
[PostgreSQL 16/18 Authoritative Database]
```

## Key Architectural Guarantees
1. **Server-Authoritative Simulation**: All choices are validated against the active universe state and event catalog on the server inside a Prisma interactive transaction. Duplicate clicks/retries use a unique `(universeId, idempotencyKey)` constraint.
2. **Immutable Branching Ancestry**: Branching a universe copies the ancestor chain references/nodes up to the branch point into a new independent `Universe` linked via `parentUniverseId` and `branchFromNodeId`, with an independent `LifeState` and `PendingEffect` queue so sibling universes never corrupt each other.
3. **Real vs. Fictional Separation**: Private `Journal` records belong exclusively to registered users and are never read by public share serializers.
4. **Bengali-First Image Export**: Share Studio renders all 20 templates at exact pixel dimensions (`1080x1920`, `1080x1350`, `1080x1080`, `1920x1080`) using browser HarfBuzz shaping (`Noto Sans Bengali`) onto offscreen Canvas 2D with same-origin export-safe illustrations.
