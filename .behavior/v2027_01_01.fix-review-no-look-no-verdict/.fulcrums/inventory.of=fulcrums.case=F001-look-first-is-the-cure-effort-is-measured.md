---
rework: clean
revoke: two-way
---
# F001 — the look-first answer is the cure; `effort` is measured, not shipped by default

## .the fork

- **A, look-first**: the answer schema opens with `look`, one line per rule and per target part, ahead of `done` / `blockers` / `nitpicks`. any host, thinker or not, must write its look before its verdict
- **B, effort**: every review ask sends an `effort`, so only hosts that declare thought support may serve
- **A + B**: both

## .taken — A, with B measured beside it in execution

- A works on the host that failed. a bare host writes what the schema asks, in field order; B works only if PrimaLabs declares no thought support, which is unread (the endpoint list sits outside this repo)
- A is brain-agnostic: every supplier honors a schema. B needs `effort` in rhachet's types (rhachet#595, absent from 1.56.0) and a supplier that reads it
- B narrows the host set, which moves cost and time, and it owes the prime poke the same `effort`, or the poke warms a host the review may never reach
- ⇒ the least cure is A. execution runs case9 and case10 ×10 under A alone; if A misses the 9-of-10 bar, B is added and measured on cost and time

## .rework — clean

a schema field and one ask parameter; neither hardens a caller.

## .revoke — two-way

no release notice, no public term. a later change may drop or add either.

## .confidence — 75%, since

the claim that a bare host writes useful look lines (and not `"ok"` ×4) is unmeasured. F002's guard is the net for that miss.

## .where

`src/domain.operations/review/schemaOfReviewOutput.ts` · `getOneReviewAnswerOfBrain.ts` · `prime/poke/setOnePrefixPoke.ts` (only under B)
