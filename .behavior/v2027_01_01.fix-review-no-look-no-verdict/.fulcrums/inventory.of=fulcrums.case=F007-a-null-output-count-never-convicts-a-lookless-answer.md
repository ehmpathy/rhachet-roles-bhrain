---
rework: clean
revoke: two-way
disputes: behavior-intent-coverage/i001/nitpick.2
confidence: 80%
verdict: null
---

# F007 — an unreported output count never convicts an answer of no look

## .the fork

a reviewer asks that an empty verdict with `look: []` and a null output count be treated as lookless, by the line count alone.

- **A, taken**: null is unreported, never low; an answer with no count is counted, as the approved vision settles (point 3)
- **B**: fail closed on the line count when the count is absent

## .taken — A, since

- **reachable: yes.** a host that reports no output count, with an empty verdict and no look line, is counted
- **rational: no.** every brain the box runs reports output tokens (the count is the floor the guard reads, and the run record prices on it); a null count is a defect in the supplier's metrics, a rare path with no past case on record
- **relevant: no.** the vision settles that a null count is never lookless: the test is for an empty verdict alone, and a host that thinks but does not tell reports `thought: null`. a line-count-only test would convict a terse, correct answer on a host whose metrics fail
- baseless: no. read `isReviewAnswerLookless.ts` and the approved vision's point 3 in the seed of the approval: the null guard is the documented rule
- reckless: no. if wrong, a lookless answer on a count-less host counts once as approved; the run record shows `look: { lines: 0, owed }` beside it, so a shepherd sees it, and no record is destroyed
- orphaned: no. `none, the line count is already in the record as the look tally`

## .rework — clean

## .revoke — two-way

## .confidence — 80%, since

the wisher settled point 3 of the approval; the open part is whether a count-less host exists at all.

## .where

`isReviewAnswerLookless.ts` (the null-count guard) · `isReviewAnswerLookless.test.ts`
