---
rework: clean
revoke: two-way
disputes: mech-failhides/i001/nitpick.2
confidence: 80%
verdict: null
---

# F008 — a malformed thought count reads as unreported, never a malfunction

## .the fork

`asReviewThoughtOfAnswer` reads a runtime-only field. a value that is present with a wrong type, or not finite, reads as `null`, which renders `host does not tell`.

- **A, taken**: read as unreported
- **B**: a `MalfunctionError` that names the observed value

## .taken — A, since

- **reachable: yes.** a supplier that emits `'812'` or `NaN` reaches the read
- **rational: no.** the supplier casts the count from a numeric usage field (`asTokensThought`); no past case on record, and no rate of one
- **relevant: no.** `thought` is a record field, never a gate: a malfunction would void a lane whose verdict is otherwise sound, for a figure the guard does not read (the guard reads output tokens, which carry the thought). an unreported count is also the true account of a count the record cannot trust
- baseless: no. read `asReviewThoughtOfAnswer.ts` and its unit case, and the guard's read of output tokens in `isReviewAnswerLookless.ts`: thought gates no verdict
- reckless: no. the record says `host does not tell`, which is an unreported count, never a false figure
- orphaned: no. `none, the unit case pins this read, and the supplier's metrics are the supplier's`

## .rework — clean

## .revoke — two-way

## .confidence — 80%, since

a loud fault is right where the field gates a verdict, and this one does not.

## .where

`asReviewThoughtOfAnswer.ts` · `asReviewThoughtOfAnswer.test.ts`
