---
rework: clean
revoke: two-way
confidence: 75%
verdict: null
---

# F022 — the layout witness retires its whole-run section comparison

## .the fork

`compileReviewPrompt.layout.integration.test.ts` compares a captured prompt of the prior layout with today's. the output contract gained a `look` block and a look line, so the sections can no longer be byte equal.

- **A, taken**: retire the two whole-section comparisons, as the file's own note declares for a contract change; keep the block checks, the header checks and the per-layout parse
- **B**: capture the prior layout again with the look text added, and keep the byte comparison
- **C**: keep the comparison and strip the look text from both sides before it runs

## .taken — A, since

- the file's note names this exact case, and says the fixture is never fixed by hand
- the intent (the move of the layout dropped no content) is still proven for a partition run by the block witness, and for a whole run by the unit snapshots of `compileReviewPrompt`
- B and C re-create a witness from a capture that the prior compiler, now gone, cannot make again, so they would witness a hand edit

## .rework — clean

a fresh capture and two assertions, if the council rules for B or C.

## .revoke — two-way

## .confidence — 75%, since

the whole-run byte comparison is gone; the unit snapshots stand in for it, and they are a weaker witness of a dropped section than a byte comparison is.

## .where

`src/domain.operations/review/compileReviewPrompt.layout.integration.test.ts`
