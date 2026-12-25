# DEPLOYMENT.md — ParallelLife Production Deployment Guide

## Requirements
- Node.js 20+ (tested on Node 26)
- PostgreSQL 15+ (tested on PostgreSQL 18)
- Reverse proxy with HTTPS (Nginx or Caddy)
- Optional: S3-compatible object storage (Cloudflare R2, AWS S3, MinIO)
- Optional: Docker & Docker Compose

## Quick Start with Docker Compose
1. Copy `.env.example` to `.env` and set strong `SESSION_SECRET`, `DATABASE_URL`, and `APP_URL`.
2. Build and start:
   ```bash
   docker compose up -d --build
   ```
3. Run migrations and seed events/templates:
   ```bash
   docker compose exec app npx prisma migrate deploy
   docker compose exec app npx tsx prisma/seed.ts
   ```
4. Verify health: `GET /api/health` returns `200 OK` with database connectivity check.

## Conventional VPS Deployment (Without Docker)
1. Install Node.js 22+, PostgreSQL 16+, and Nginx/Caddy.
2. Create PostgreSQL database and dedicated role.
3. Configure `.env` (never commit secrets).
4. Build and migrate:
   ```bash
   npm ci
   npx prisma generate
   npx prisma migrate deploy
   npx tsx prisma/seed.ts
   npm run build
   ```
5. Run with systemd or PM2 (`NODE_ENV=production node .next/standalone/server.js`).
6. Configure Nginx reverse proxy (`deploy/nginx.conf.example`) with Let's Encrypt TLS (`certbot --nginx`).

## Backup & Restore
- Backup: `./scripts/backup-db.sh` (or `scripts/backup-db.ps1` on Windows) runs `pg_dump --format=custom`.
- Restore: `./scripts/restore-db.sh <backup-file>` restores into a target database safely.

## Safe Rollback
1. Keep the previous `.next/standalone` release artifact or Docker image tag.
2. Always take a `pg_dump` snapshot before running `prisma migrate deploy`.
3. Roll back application image/process first; restore DB snapshot only if a destructive migration occurred.
