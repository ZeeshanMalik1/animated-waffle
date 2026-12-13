# Tasks

The task system of record for Society OS development.

## Files
- `backlog.md` — every known work item not yet phase-placed.
- `current-phase.md` — **source of truth** for the active phase's tasks.
- `completed.md` — finished, verified work (append-only).
- `bugs.md` — open defects.
- `phases/phase-NN-*.md` — per-phase task lists + acceptance criteria
  (Phase 0 through 7).

## Status marks
- `[ ]` not started · `[~]` in progress · `[x]` completed (verified) ·
  `[!]` blocked

## Task format (every task)
```
- [ ] P{n}-T{nn} — description
  - Priority: P0|P1|P2
  - Depends: P{n}-T{mm}
  - Accept: <acceptance criteria, concrete>
  - Verify: <command or manual check that proves it>
```

## Rules
- Small, independently completable and testable tasks.
- A task is `[x]` only after its **Verify** step ran and passed.
- Blocked tasks get a `.ai/blockers.md` entry the same day.
- Moving phases = updating `current-phase.md` to the next phase file and
  recording the exit report in `completed.md`.
