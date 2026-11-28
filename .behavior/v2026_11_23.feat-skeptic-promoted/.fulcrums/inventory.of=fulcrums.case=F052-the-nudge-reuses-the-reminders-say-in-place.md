# fulcrum F052 · the-nudge-reuses-the-reminders-say-in-place

- **fork**: the vision (`1.vision.yield.md:339`) and seed S022 deliver the soft nudge the way the route reminder does (`sayToClone`, `getRouteDriverCloneAddr`). the soft child had its own `rhx clone whoami` + `clone say` path instead, a second path beside a paved one. so either the instinct imports the pair from `route/reminder/` as it stands, or this round lifts the pair to a shared home and renames it
- **taken**: import as is. `setInstinctNudgeSaid` composes the pair: no serial → not said, reason recorded; a reach failure (exit 2) → not said, `sayToClone`'s reason recorded; a genuine fault → recorded, then rethrown, so the detached child exits loud
- **why**:
  - the vision names the pair; a second delivery would drift from it (`rule.always.reuse-pavement-before-improvise`)
  - the lift renames two exports across about ten files of a domain this route does not touch, which fails CLEAN; it waits for its own diff
  - rivals: keep the instinct's own path (rejected: a braided trail, and it read the address via a subprocess the env already holds); lift now (rejected: dirty for this diff)
- **rework**: clean — the lift is a move plus a rename, and the instinct's one import line follows it
- **confidence**: 85%. the reason for low: `getRouteDriverCloneAddr` reads wrong at an instinct call site until the lift lands
- **where**: `src/domain.operations/instinct/setInstinctNudgeSaid.ts`, `.dream/v2026_11_27.lift.clone-say-out-of-route-reminder.md`
- **verdict**: open
