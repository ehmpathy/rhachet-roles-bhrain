---
rework: clean
revoke: two-way
confidence: 70%
verdict: null
---

# F020 — a lane owes at most two look lines

## .the fork

F002 set the lines owed at `min(rulesCount, 3)`. the stored runs of the 25-rule clean target show the host writes two specific lines and none writes three.

- **A, taken**: `min(rulesCount, 2)`
- **B**: `min(rulesCount, 1)`
- **C**: keep 3, and let the re-ask on the twin clear each first answer

## .taken — A, since

- of 20 empty-verdict first answers on the 25-rule clean target, 17 wrote two specific counted lines (125 to 220 tokens, none at 256); a floor of 3 read 20 of 20 as lookless, 2 reads 3 of 20, 1 reads 1 of 20
- across 163 stored empty-verdict answers on that rubric none reached 3 counted lines, so at 3 the line half of the test is dead and only the 256-token floor decides
- a look of no look (dots, one word, empty, a prompt echo) counts 0 lines, so 2 still parts it
- A keeps a second line as the proof of a look, so a one-line fluent miss on a wide rubric is still asked again; B would pass it

## .rework — clean

one constant and its cases; the vision lines that name the floor.

## .revoke — two-way

## .confidence — 70%, since

the count is over one host and one rubric; a brain that writes one specific line on a wide rubric is asked again, which costs an ask and blocks no approval that was earned.

## .where

`getOneReviewLookLinesOwed.ts`, `isReviewAnswerLookless.test.ts`, `1.vision.yield.md`
