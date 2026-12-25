# SECURITY.md — ParallelLife Security & Privacy Architecture

## Authentication & Sessions
- Passwords hashed with Node `crypto.scrypt` using 16-byte random per-user salts and constant-time verification (`crypto.timingSafeEqual`).
- Sessions use 32-byte cryptographically random opaque tokens; only SHA-256 hashes are stored in PostgreSQL (`sessions`, `guest_sessions`).
- Cookies set `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` in production.
- Password reset and email verification tokens are single-use, hashed at rest, and expire automatically.

## Authorization & IDOR Prevention
- Every API route resolves the active authenticated `User` or `GuestSession` on the server and scopes all queries strictly by `userId` or `guestSessionId`.
- Client-supplied ownership IDs, attribute values, or role flags are rejected or ignored.
- Admin routes enforce `user.role === 'ADMIN'` and `user.status === 'ACTIVE'` server-side and record audit logs in `audit_logs`.
- Administrators have no endpoint to browse private user diaries (`journals`).

## Privacy & Data Separation
- Real-life `journals` are private by default and excluded from public share serialization.
- Public shares store an explicitly sanitized snapshot (`sanitizedPayload`) with zero email addresses, user IDs, diary entries, or hidden metadata.
- Guest sessions expire after `GUEST_SESSION_TTL_DAYS` (default 14 days). Registered users can export all their data as JSON (`/api/account/export`) or permanently delete their account and cascading records (`/api/account/delete`).

## Input, Upload & Transport Hardening
- Strict Zod validation on all request payloads.
- File uploads validated by MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), magic-byte signature verification, and 5 MB maximum size; stored outside `public/` and served via authorized `/api/media/[id]`.
- Security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) applied globally in `next.config.ts`.
- In-memory sliding-window rate limiter protects auth, guest creation, choice submissions, public reports, and AI endpoints.
