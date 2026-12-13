# Deployment

Target: **Vercel (Next.js) + MongoDB Atlas**. The app must not depend on
local dev data — everything (orgs, users, content) lives in the connected
database.

## 1. Local setup

```
npm install
cp .env.example .env
# fill: MONGODB_URI, AUTH_SECRET (>=32 random chars), NEXT_PUBLIC_APP_URL
npm run db:seed            # dev only
npm run dev
```

## 2. MongoDB Atlas

- Free M0 is fine for the society (<50 users, tiny data).
- Create a database `society-os` (dev) and `society-os-prod`.
- Create a read-write DB user; copy the URI into `MONGODB_URI`.
- Atlas free tier does **not** support replica-set transactions —
  document which multi-write flows degrade to "best-effort sequential
  writes + audit log" when transactions are unavailable
  (database-schema §6 lists the flows that *want* transactions).

## 3. Environment (production)

Required: `MONGODB_URI`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`
(https://…-yourteam.vercel.app), `INTEGRATION_ENCRYPTION_KEY`
(32-byte base64 — for encrypted integration credentials).
Optional: Ably, GCal/GitHub OAuth pairs, email provider.
Verify at startup (`lib/env.ts`) fails fast with a named list of missing
vars.

## 4. Build & deploy (Vercel)

1. Push to GitHub → Vercel imports the repo (framework auto-detected).
2. Set env vars in Vercel project settings (never in code).
3. `vercel` deploys a preview per PR; `vercel --prod` for main.
4. After first deploy: run index creation via
   `node scripts/ensure-indexes.mjs` (idempotent; also run in CI) or rely
   on Mongoose `syncIndexes` **dev-only flag** (off in prod by default).

## 5. Domain & HTTPS

- Custom domain: point CNAME at Vercel; Vercel provisions certs. Set
  `AUTH_TRUST_HOST=true` and `NEXT_PUBLIC_APP_URL` to the domain.
- Session cookies: `Secure` in prod, `SameSite=Lax`, domain-scoped.

## 6. Storage & realtime

- Files: dev = local disk under `storage/` (gitignored). Prod = S3-
  compatible bucket via `STORAGE_PROVIDER`; store the object key on
  `messages.attachments` / task attachments, generate signed URLs at read
  time (never store long-lived public URLs for private content).
- Realtime: Ably keys in env; without them the app runs on the polling
  fallback (documented behavior, not a bug).

## 7. Backup & recovery

- Atlas: enable automated continuous backups (or daily on free tier —
  snapshot a data export weekly to a private bucket).
- RPO/RTO targets: ≤ 24h RPO, ≤ 4h RTO for the MVP scale.
- `scripts/restore-checklist.md` (in this doc's folder) walks a restore.

## 8. Monitoring & error hooks

- Vercel analytics + a Sentry `DSN` (Phase 7) capturing `AppError` codes.
- `/api/health` wired to an uptime check (DB ping, not just process liveness).
- Audit logs retained ≥ 1 year (operations/backup-recovery.md).

## 9. Pre-flight (before claiming "production-ready")

- [ ] Phase 7 security + e2e suites green on the deployed env (staging
      first, with a real Atlas DB and real auth).
- [ ] Rate limiting active on auth + messaging endpoints.
- [ ] Secure headers verified (Security-Policy, CSP, X-Content-Type-Options,
      Referrer-Policy).
- [ ] Backup + restore drill actually run once, not just written.
- [ ] No dev-only code paths reachable in prod (`process.env.NODE_ENV`
      guards on seed, memory-server, `syncIndexes`).
