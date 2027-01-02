---
rework: clean
revoke: two-way
confidence: 65%
verdict: null
---

# F025 — the thought count leaves with the field; the record keeps none

## .the fork

the commander said the count of thought in the run's record stays, if it was there without the field.

- **A, taken**: the record reads as on main; the count leaves with the rest
- **B**: keep `metrics.realized.thought`, read off the tokens the brain reports for thought

## .taken — A, since

- the count was added in this branch, beside the field; on main there is no such record
- the promise in #44 is made by the adapter, so it owns the fact that thought was kept; a count in the record has no reader that acts on it
- B needs new wires through the brain answer, the partition merge, and the snapshots

## .rework — clean

one optional field on the record, one read off the brain's usage, one test. the commit `fa907b6d` has the shape.

## .revoke — two-way

## .confidence — 65%, since

the commander may want the count for a shepherd who doubts a verdict.

## .where

`src/domain.objects/Reviewer/ReviewRunMetricsRealized.ts`
