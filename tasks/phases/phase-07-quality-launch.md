# Phase 7 — Quality, Security & Launch

Status: NOT STARTED.

## Scope
- Test suites: full unit + integration + E2E (5 journeys from
  `docs/product/user-journeys.md`) + security suite (unauthorized,
  cross-org, private resources, malformed ids, rate-limited endpoints).
- Input validation audit; rate limiting on auth + messaging; secure
  headers; CSRF protection; file upload validation.
- Database index audit; logging + error-monitoring hooks (Sentry DSN).
- Accessibility pass (landmarks, focus, contrast, keyboard).
- Performance pass (message/task query timing, bundle size).
- Deployment docs finalization + backup/restore drill actually run.

## Acceptance
- All suites green on a real (staging) environment — not just local.
- Security suite green, incl. cross-org isolation on every module.
- Restore drill executed and logged in
  `docs/operations/backup-recovery.md` within RTO/RPO targets.
- "Production-ready" is claimed **only** after this phase — not because
  the app runs locally.

## Task sketch
P7-T01 e2e journeys (J1–J5) · P7-T02 security suite · P7-T03 rate
limiting + headers + CSRF audit · P7-T04 upload validation · P7-T05 index
audit + monitoring hooks · P7-T06 a11y pass · P7-T07 performance pass ·
P7-T08 deploy + restore drill + launch checklist.
