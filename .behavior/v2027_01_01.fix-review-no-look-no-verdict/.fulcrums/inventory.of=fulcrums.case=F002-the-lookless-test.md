---
rework: clean
revoke: two-way
---
# F002 — lookless ⟺ fewer look lines than rules, and thought null or under 256

## .the fork

what, mechanically, is "no look"?

- by text alone: `look` has fewer lines than the rubric has rules
- by thought alone: thought tokens null or under a floor
- by both (taken): lookless only where the text is short **and** the thought is low or unreported

## .taken — both, since

- a thinker may think 3,000 tokens and write a terse `look`; that is a look, and must count
- a bare host reports `thought: 0` or `null`; its only evidence of a look is its text
- the rule count is known at compile, so the test is exact and needs no brain
- 256 sits far under the box host's floor (1,106 output tokens) and far over PrimaLabs' 17

## .rework — clean

one pure predicate (`isReviewAnswerLookless`) and one constant.

## .revoke — two-way

internal; no consumer reads the threshold.

## .confidence — 70%, since

"one line per rule" may be too strict where a rubric has many small rules a host groups in one line. execution checks the look line counts of the 20 box runs against their rule counts before the floor is fixed.

## .where

a new `src/domain.operations/review/isReviewAnswerLookless.ts`, read in `getOneReviewAnswerOfBrain.ts`
