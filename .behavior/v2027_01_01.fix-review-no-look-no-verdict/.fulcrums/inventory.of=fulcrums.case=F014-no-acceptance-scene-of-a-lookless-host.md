---
rework: clean
revoke: two-way
disputes: enroll-impl-behavior-intent/i005/nitpick.2
confidence: 75%
verdict: null
---

# F014 — the look has no cli acceptance file

## .the fork

none of the six cli acceptance files touches the look.

- **A, taken**: the look is proven at the integration layer, where a scripted brain answers lookless
- **B**: add an acceptance file with a mock of a lookless host

## .taken — A, since

- **reachable: yes.** a cli change could break the look and leave the acceptance files green
- **rational: no.** a lookless host cannot be summoned on demand, and an acceptance test may not mock (`rule.forbid.acceptance.mocks`); the integration scenes (`stepReview.caseLookless`, and the look in the lane, partition and merge tests) drive the same code the cli runs
- **relevant: no.** the look changes no flag and no exit code; the cli reads the same counts it read before
- baseless: no. read `stepReview.caseLookless.integration.test.ts` and the six acceptance files
- reckless: no. a break of the look fails an integration scene first
- orphaned: no. `none, the integration scenes are the proof`

## .rework — clean

## .revoke — two-way

## .confidence — 75%, since

the reviewer's line on the exit code of a whole-lane `ReviewLooklessError` is a fair read of `review.ts` line 830; the scene of that error is owed by CL002.

## .where

`src/contract/cli/`, `stepReview.caseLookless.integration.test.ts`
