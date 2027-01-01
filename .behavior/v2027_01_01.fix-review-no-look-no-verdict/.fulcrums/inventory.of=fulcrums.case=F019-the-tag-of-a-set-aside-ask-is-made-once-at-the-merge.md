---
rework: clean
revoke: two-way
disputes: enroll-impl-arch-defects/i006/nitpick.8
confidence: 70%
verdict: null
---

# F019 — the set-aside asks are tagged once, at the merge

## .the fork

the output-limit retry returns untagged evidence, and the lookless retry returns `{ evidence, cause }`; one function merges them.

- **A, taken**: the merge tags each ask once; the on-disk `runaways` key stays
- **B**: both retries emit `{ evidence, cause }` at the source, and one list is passed

## .taken — A, since

- **reachable: yes.** a third cause would need a tag in a third place
- **rational: no.** the output-limit retry is not this change's, and its evidence shape has three callers; a tag at its source ripples a set of snapshots this change leaves alone, for a cause that has one value there
- **relevant: no.** the wish asks for no change of the output-limit retry; a reader of the record sees each ask tagged
- baseless: no. read `withOutputLimitBrainRetry.ts` and `asReviewRunMetricsRealizedOfAsks.ts`: the merge tags `output-limit` on the untagged list
- reckless: no. a wrong tag shows in the record
- orphaned: no. `none, the merge is one function with a looped test`

## .rework — clean

## .revoke — two-way

## .confidence — 70%, since

the reviewer is right that F017 said both lists carry a tag; F017 is corrected, and this entry stands on the merge alone.

## .where

`asReviewRunMetricsRealizedOfAsks.ts`, `withOutputLimitBrainRetry.ts`
