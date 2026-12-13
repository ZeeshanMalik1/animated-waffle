# Backup & Recovery

Targets at MVP scale: **RPO ≤ 24h, RTO ≤ 4h**.

## Backup

- **MongoDB Atlas**
  - Free/shared tier: no continuous snapshots — export the `society-os-prod`
    DB weekly (and before every deploy) with `mongodump` to a private
    bucket (S3/GCS), keep 4 generations.
  - If on a dedicated cluster: enable continuous automated backups; keep
    7 days point-in-time.
- **Files** (if S3 storage is in use): bucket versioning on; lifecycle to
  Glacier after 30 days.
- **Secrets/env**: Vercel env vars are the source of truth; keep a
  sealed, access-controlled copy (encrypted at rest) of the *names and
  structure* — never of secret values.

## Restore drill (do at least once before launch)

1. Spin up a throwaway Atlas cluster + new Vercel project.
2. Restore the latest `mongodump` into it.
3. Set env, deploy, log in as the seeded owner, confirm a known doc + task
   + channel are present and readable.
4. Record time taken vs. the 4h RTO in this file (append a dated line).

```
Restore log
- (none yet)
```

## Retention & deletion behavior

| Data | Retention | Deletion |
|---|---|---|
| Messages | Society-owned, no auto-prune | Admin/owner can archive a channel; hard delete only via org purge (Phase 7) |
| Documents | No auto-prune | Soft-archive (`archivedAt`); hard delete = owner/admin |
| Document versions | Cap 30 per doc | Drop oldest on overflow |
| Notifications | Read > 90d archived (job, Phase 7) | Auto-prune |
| Audit logs | ≥ 1 year | Prune only with owner consent |
| Integrations | Per-org | Disconnect = null out encrypted credentials |
| Memberships (left) | Retain for audit | Status `left`; re-invite reactivates |

Account purge (user-initiated, Phase 7): delete our `users` row, Better
Auth user + sessions, memberships; org-owned content authored by the user
is *not* auto-deleted (society data outlives the member) — documented,
owner-consented.
