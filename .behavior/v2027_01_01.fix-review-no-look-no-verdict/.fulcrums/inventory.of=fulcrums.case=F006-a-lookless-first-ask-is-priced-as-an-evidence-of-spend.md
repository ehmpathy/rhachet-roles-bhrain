---
rework: clean
revoke: two-way
---
# F006 — the billed first ask of a lookless answer is summed into the run through the shared ask evidence, tagged by its cause

## .the fork

the first ask of a lookless answer was billed, and the brain's answer carries only the ask that answered.

- **A, taken**: the first ask's provider, generation, and output count ride the `ReviewAskEvidence` shape (the type the output-limit retry shares), and the extant sum prices it at the full input rate (an upper bound). the record's `runaways` list tags each entry with its `cause`: `output-limit` or `lookless`
- **B**: a new evidence type, a new list on the record, and a new price path

## .taken — A, since

- the three fields are the same three; a second type would copy them
- the sum already refuses to report a total where a billed ask has no count, which is the verdict a lookless ask needs too
- the peers read the first cut as a lookless ask named a runaway (5 concerns over 4 lanes), so each entry now names its cause, and the field's doc names both causes

## .rework — clean

## .revoke — two-way

## .confidence — 80%, since

a `cause` on each entry keeps one list and names which fault put an ask there. a reader who wants the lookless asks apart filters on `cause`.

## .where

`ReviewAskEvidence.ts` · `withLooklessBrainRetry.ts` · `asReviewRunMetricsRealizedOfAsks.ts` (the `cause` tag) · `ReviewRunMetricsRealized.ts` (`ReviewRunAskCause`)
