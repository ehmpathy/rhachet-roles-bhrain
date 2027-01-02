---
rework: clean
revoke: two-way
disputes: arch-hazards-maintenance/i001/nitpick.4
confidence: 70%
verdict: null
---

# F010 — the merge test's `asResult` helper defaults `thought` and `look`

## .the fork

`asResult` in `getOneReviewResultOfPartitions.test.ts` takes `thought?` and `look?`, and defaults each to `null`. the rule against optional inputs binds the internal contracts of prod code.

- **A, taken**: the helper keeps the two optional, so the 20 cases that read no thought stay about their own figure
- **B**: make both required, and pass `null` at each of 20 call sites

## .taken — A, since

- **reachable: yes.** a case may omit either field
- **rational: no.** the omission cannot reach prod: the helper is test code, and a case that reads thought sets it (`[case0]`, `[case6]`)
- **relevant: no.** the rule binds "internal contracts outside src/contract/"; a test helper is no contract, and 20 lines of `thought: null` would bury the one figure each case reads
- baseless: no. read `getOneReviewResultOfPartitions.test.ts`: the helper serves 20 cases, and only `[case0]` and `[case6]` read thought or look
- reckless: no. a wrong default fails the case that reads the field
- orphaned: no. `none, test-only`

## .rework — clean

## .revoke — two-way

## .confidence — 70%, since

the same reviewer also asked for the `blockers` input of `asAnswer` in `withLooklessBrainRetry.test.ts` to be required, and that one is now required; it has 4 call sites, so it costs little.

## .where

`partition/getOneReviewResultOfPartitions.test.ts` (`asResult`)
