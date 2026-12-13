# Integration Adapters

All integrations are **optional and configurable**. Each lives behind an
interface in `lib/integrations/<provider>` with a `ProviderConfig` (from the
`integrations` collection row) and a `disabled()` mode that the app degrades
gracefully to. No API key or credential ever reaches the browser; secrets are
stored encrypted server-side (`integrations.encryptedCredentials`,
AES-256-GCM, key from env `INTEGRATION_ENCRYPTION_KEY`).

## Status per provider (MVP release 1)

| Provider | Interface | MVP state |
|---|---|---|
| Realtime (Ably / polling) | `RealtimeProvider` | **Shipped** — polling is the default; Ably activates when `ABLY_*` env present. |
| GitHub | `GitHubProvider` (list org repos, PR status, link repo to project) | **Interface only** — `createConnection`, `fetchRepos`, `prState` defined; not wired until OAuth app + env configured. UI shows "connect" that explains configuration is needed. |
| Google Calendar | `GCalProvider` (push event, pull events) | **Interface only** — not claimed functional (no OAuth loop implemented). |
| Email (notifications, password reset) | `EmailProvider` | **Console fallback** — logs the email; pluggable to Resend/SMTP via `EMAIL_PROVIDER`. Verification/reset flows work with the console fallback and are documented as "email not yet delivered — configure provider". |
| File storage | `StorageProvider` (upload, signed URL, delete) | **Local disk** in dev (`STORAGE_PROVIDER=local`); S3-compatible interface defined for later. |
| AI | `AIProvider` (summarize, generate, kb-search) | **Not in MVP** — interface sketched in types only; zero implementation. Never blocks release. |

## Rules

1. An integration is "connected" only after its OAuth/credential flow
   completes AND a real round-trip succeeds. Until then the UI label is
   "not connected", never "live".
2. Each adapter logs to `audit_logs` on connect/disconnect/error with the
   actor.
3. Adapters must be pure w.r.t. org data: they never mutate core
   collections directly; they call feature services like any other caller
   (so authorization still applies).
4. Provider-specific config is namespaced under
   `integrations.config[provider]` so one row per provider.
