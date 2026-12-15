# F16 — the walk id is a date and an ordinal

## .the fork
- keep the walk id as the compact open instant (a dash time id), and strip it only from fixtures
- or re-key the id to the open date plus a per-day ordinal (`v2026_11_24.1`), with no time of day

## .taken, why
re-key. S10 forbids a time of day in any committed file. the id lands in the journal marker and section title, and a seat may commit its journal. a fixture-only cure leaves every committed journal stamped. the ordinal parts two walks of one day; `openedAt` (a runtime state field, in the gitignored cache) still orders walks.

## .rework
clean. the walk code has not shipped, so no extant state file or journal carries the old id. a revert restores `asWalkId`, `RE_WALK_FILE`, and the render mask.

## .confidence — 85%
why not higher: the shape `v<date>.<n>` borrows the route's own date prefix rather than a settled walk-id term; the commander may prefer another form.

## .where
- `src/domain.operations/learn/walk/asWalkId.ts`
- `src/domain.operations/learn/walk/daoWalk.ts` (`RE_WALK_FILE`)
- `src/contract/cli/.test/asLearnerRenderStable.ts` (the mask)

## .verdict
open.
