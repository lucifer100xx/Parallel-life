# TESTING.md — ParallelLife Testing Strategy

## Test Suites
- **Event Catalog Validation (`npm run validate:events`)**: Validates all 300+ bilingual events for duplicate IDs, missing translations, invalid age/period ranges, broken follow-ups/prerequisites, and reachability.
- **Unit Tests (`npm run test:unit`)**: Tests pure domain simulation rules, seeded deterministic PRNG, eligibility filters, historical era matching, butterfly effect triggers, financial lab assumptions, archetype computation, and recap sanitization.
- **Integration Tests (`npm run test:integration`)**: Runs against PostgreSQL (`TEST_DATABASE_URL`) to verify auth lifecycle, transactional guest-to-account migration, universe branching isolation, concurrent/idempotent choice submissions, public share publish/unpublish, and account deletion.
- **Security Tests (`npm run test:security`)**: Verifies cross-user IDOR blocking, non-admin RBAC blocking on admin APIs, private diary leakage prevention in public shares, upload magic-byte rejection, rate limiting, and input validation.
- **Browser & Visual E2E Tests (`npm run test:e2e`)**: Playwright tests across mobile (`390x844`) and desktop (`1440x900`) viewports verifying guest onboarding, character creation, story progression, Bangla switching, multiverse branching, Life Reveal, Share Studio PNG download, public links, and friend challenges.
- **Backup & Restore Verification**: Automated verification using `pg_dump` and `psql` restore into a clean verification database.
