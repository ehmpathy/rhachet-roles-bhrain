---
rework: clean
revoke: two-way
confidence: 60%
verdict: null
---

# F024 — the json schema does not refuse an empty seen list yet

## .the fork

the commander asked whether a json schema closes the gap.

- **A, taken**: keep the guard; leave the zod schema as is; file the bound (`minItems` on the schema sent to the host only) as a want
- **B**: add `.min(1)` to the zod schema
- **C**: add `minItems` to the json schema the host gets, and leave the zod parse as is

## .taken — A, since

- a `.min(1)` in the zod schema makes an empty list fault at the parse, before the unseen retry can run, so a lane would malfunction where it now re-asks
- whether a host honors `minItems` is not measured; it needs the provider key
- the guard is the proof that stays true wherever the host answers

## .rework — clean

one bound on the schema sent to the host, plus one test, once C is measured.

## .revoke — two-way

## .confidence — 60%, since

C may be the best half of the cure, and it is unmeasured.

## .where

`src/domain.operations/review/schemaOfReviewOutput.ts`
