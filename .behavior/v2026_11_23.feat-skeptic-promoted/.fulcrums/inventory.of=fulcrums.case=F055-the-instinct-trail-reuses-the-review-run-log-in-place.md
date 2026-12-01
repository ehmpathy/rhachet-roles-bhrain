# fulcrum F055 · the-instinct-trail-reuses-the-review-run-log-in-place

- **fork**: the instinct ask writes the same run-log trail a review run writes, through six primitives that live under `domain.operations/review/` (`genLogDirName`, `isLogDirName`, `asLogDirMintedAt`, `asReviewRunMetricsRealized`, `withDeadline`, `MINUTES_OF_CACHE_REACH`). peer review i001 r5 blocker.1 named the imports a scope leak. so either lift the six to a shared home in this pr, or import them in place and catch the lift
- **taken**: import in place; the lift is caught as a dream (`.dream/v2026_11_27.lift.run-log-primitives-out-of-review.md`)
- **why**:
  - the reuse is the design, not an accident: one trail format so one meter reads both spends (`define.skeptic.instinct-via-subconscious.md:55`). a duplicate would let the two trails drift, the very harm the reviewer names
  - none of the six is review policy. `MINUTES_OF_CACHE_REACH` is the provider's cache ttl, the same fact for any ask to that provider, so a change to it should move both classifications at once
  - `withDeadline`'s `asError` option is a generic seam (the caller names its own error), not a review-only branch
  - the lift moves six files and rewrites ~23 import sites in `review/`, a context this route does not otherwise touch, so it fails CLEAN (`rule.always.fix-forward-under-scouts-honor`)
  - rivals: lift now (rejected: a cross-context move smuggled into a feature diff); duplicate the narrow pieces (rejected: two trail formats that can drift)
- **rework**: clean — the lift is a mechanical move plus import rewrites, with no caller hardened against the current path
- **confidence**: 80%. the reason for low: a reader of the imports alone sees a reach across a boundary until the lift lands
- **where**: `instinct/stepInstinct.ts`, `instinct/meter/{InstinctAskRecord,getOneInstinctAskMeter,getAllInstinctAskMeters,asInstinctAskCacheCause}.ts`
- **verdict**: open
