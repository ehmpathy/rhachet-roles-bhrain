---
rework: dirty
revoke: two-way
disputes: enroll-impl-behavior-intent/i011/blocker.3
confidence: 60%
verdict: null
---

# F021 — a faulted optional ask keeps the lane's spend unmeasured

## .the fork

the twin's re-ask faulted, so its spend may have been billed with no figure, and the first answer is kept.

- **A, taken**: the faulted ask counts in `unmeasured`, so no `metrics.realized.json` is written and `thought` reads null, as the wish's never-under-report rule says
- **B**: the kept ask's figures stay measured, and the faulted ask reads "1 ask unreported" (`spend: ≥ $x`)

## .taken — A, since

- the wish asks that a total never read low; a faulted ask may have billed, so a measured total beside it would read low
- B changes the one home of that rule (`setMetricsRealizedOrUnmeasured`), the merge, the stdout and the meter's grade together, and a snapshot set each

## .rework — dirty

the ledger touches the wrapper's return, the merge, the stdout and the record.

## .revoke — two-way

## .confidence — 60%, since

the lane says "host does not tell" where the first ask did tell its thought, which is a false line on a path the vision designs. a human rules the trade between the wish's rule and a lower-bound figure.

## .where

`setMetricsRealizedOrUnmeasured.ts`, `asReviewRunMetricsRealizedOfAsks.ts`, `getOneReviewAnswerOfBrain.ts`
