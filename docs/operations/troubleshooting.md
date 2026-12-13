# Troubleshooting

## Local dev

| Symptom | Likely cause | Fix |
|---|---|---|
| `MongooseError: Mongoose: connection not open` | `MONGODB_URI` missing/wrong, or Atlas IP allowlist blocks you | Check `.env`; Atlas → Network Access → allow your IP (or `0.0.0.0/0` for dev). |
| Better Auth "no session found" after login | Cookie not set / domain mismatch | Confirm `AUTH_TRUST_HOST=true` locally, `NEXT_PUBLIC_APP_URL` matches the host you open. Clear cookies; re-login. |
| Build works, `npm run dev` crashes on first DB call | Server/client model import (Mongoose in a client bundle) | Ensure no service/model import in a `"use client"` file; DB access is server-only (`lib/db`). |
| Duplicate realtime messages on poll + Ably | Both adapters active | Set exactly one: `REALTIME_PROVIDER=ably` (with `ABLY_*`) **or** `none` (polling). |
| "Live updates off" banner | Polling fallback (Ably not configured) | Expected. Add Ably env or dismiss the banner (per session). |
| Kanban card doesn't move after drag | Optimistic rollback on 500 | Check the move request in devtools → it's an authz or position conflict; fix the status value. |
| Timezone off by a few hours | Storing local, not UTC | All storage is UTC; display uses the user's `timezone` field. Set it in profile; events carry their own `timezone`. |
| E2E flaky on "notification appears" | Realtime vs poll timing | E2E should poll or wait for the notification via the API, not assume Ably. |

## Production

| Symptom | Likely cause | Fix |
|---|---|---|
| 500s + `MongooseServerSelectionError` | Atlas outage / network / IP allowlist | Check Atlas status; confirm allowlist includes Vercel's egress (use "allow all" for the region, or Vercel's egress CIDRs if you lock down). |
| 429s on login | Rate limiter too tight / stuck in-memory bucket after redeploy | Restart clears buckets (expected). Widen thresholds if false positives. |
| Messages slow to appear | Polling fallback active (no Ably) | Configure Ably; or accept the 30s delay (documented). |
| "Not enough memory" / OOM on the DB connection | Connection pool leak (multiple `mongoose.connect`) | Use the singleton `lib/db/connection.ts`; never call `connect` in a module that can be re-imported. |
| Index build stalls a deploy | `syncIndexes` on in prod | Off by default; run index creation via the script, not boot. |
| Uploaded file 403s on serve | Signed URL expired / wrong bucket region | Regenerate the signed URL; check `STORAGE_*` env and bucket ACLs. |
| "Cross-org read denied" spikes in logs | A user's active org is out of sync with the resource | Force re-resolve org context; check the org switcher stored the membership. |

## Diagnostics

- Request id is returned in every error envelope — grep logs by it.
- `/api/health` → DB ping + uptime (uptime check target).
- Audit logs (`audit_logs`) are the source of truth for "who changed X".
- If unsure: read `.ai/current-state.md` and `.ai/blockers.md` first —
  known issues are recorded there, not discovered.
