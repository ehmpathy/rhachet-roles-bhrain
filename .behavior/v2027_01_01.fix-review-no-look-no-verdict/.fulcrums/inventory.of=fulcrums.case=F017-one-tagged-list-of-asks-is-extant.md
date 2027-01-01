---
rework: clean
revoke: two-way
disputes: enroll-impl-arch-defects/i005/nitpick.4
confidence: 70%
verdict: null
---

# F017 — the set-aside ask has two names, and two lists merge

## .the fork

the set-aside ask is `lookless` in the list, the retry wrapper and the error, and carries the cause `thoughtless` too; `asReviewRunMetricsRealizedOfAsks` merges `runaways` and `lookless`.

- **A, taken**: the two lists merge at the one function, each ask tagged by cause; the on-disk name `runaways` stays
- **B**: emit one tagged list from both retries

## .taken — A, since

- **reachable: yes.** a reader may take `lookless` for the only cause
- **rational: no.** the output-limit retry returns untagged evidence and the lookless retry returns `{ evidence, cause }`; the merge is one function with a looped test (`asReviewRunMetricsRealizedOfAsks.test.ts`) that tags each ask once, and a tag at the source reaches no file on disk
- **relevant: no.** the output-limit retry is not this change's, and a rename of `runaways` would break a file already on disk (the record says so)
- baseless: no. read `asReviewRunMetricsRealizedOfAsks.ts` and its test
- reckless: no. a wrong tag shows in the record
- orphaned: no. `none, the merge is one function`

## .rework — clean

## .revoke — two-way

## .confidence — 70%, since

the error messages still branch on cause in two places; a table keyed by cause would read better, and the two branches are small.

## .where

`asReviewRunMetricsRealizedOfAsks.ts`, `ReviewLooklessError.ts`
