---
rework: clean
revoke: two-way
---
# F002 — lookless ⟺ empty verdict, fewer look lines than min(rulesCount, 3), and output tokens under 256

verdict: ruled, amended by seed S001 — a host that thinks but does not tell reports thought `null`, so thought tokens cannot be the floor; output tokens are always reported and carry the thought. an answer that names a blocker or a nitpick has looked, so only an empty verdict is tested.

amended again by seed S003 — a look line counts by what it says: at least three words of two letters or more, and a line said again counts once. dots, a bare "ok" and one word are no line. measured on PrimaLabs: 45 of 120 guarded runs answered with dots alone (11 of 40 defect runs, 34 of 80 clean), and the gL misses on case9 and case10 were 2 of 3 and 3 of 6 dots. the line count the test reads is the counted one, and `look.lines` in the run record is the same count.

## .the fork

what, mechanically, is "no look"?

- by text alone: too few look lines
- by thought alone: thought tokens null or under a floor
- by both (taken): lookless only where the text is short **and** the thought is low or unreported

and, for the text: how many lines are owed?

- one per rule file (`rulesCount`) — refuted: a broad lane globs ~147 rule files here (`.agent/**/rule.*.md`), so the floor would demand ~147 lines at the output rate, and a host that rightly skips rules that do not bear on the target would read as lookless
- `min(rulesCount, 3)` (taken): a small fixed floor, capped by a rubric smaller than it

## .taken — both signals, floor `min(rulesCount, 3)`, since

- a thinker may think 3,000 tokens and write a terse `look`; that is a look, and must count
- a bare host reports `thought: 0` or `null`; its only evidence of a look is its text
- the 17-token class writes zero lines; a floor of three catches it, and a one-line junk look, with no demand that scales with the rubric
- `rulesCount` is known before the ask (`ReviewRunMetricsExpected.ts:33`), so the test needs no brain
- 256 sits far under the box host's floor (1,106 output tokens) and far over PrimaLabs' 17

## .measured — 2027-01-01, the same probe as F001 (PrimaLabs, 25-rule rubric, 8 defect cases and one clean target, ten runs an arm)

- the guard arm (G) asked again in 38 of 80 defect-case runs and 1 of 10 clean runs. 17 of 80 (defect) and 1 of 10 (clean) answered lookless twice and malfunction the lane
- the bare class (base and B arms) wrote 17–22 output tokens and no look in every run: the floor catches each one
- after the re-ask, 52 of 80 G answers wrote 3+ look lines (A alone: 33 of 80): the second ask on the same tier looks more often than the first (F003's open figure: of the 38 defect-case re-asks, 21 cleared the test and 17 stayed lookless)
- the wide rubric (25 rules) moved the look length, never the floor: real looks wrote 3 to 15 lines, so `min(rulesCount, 3)` stays fixed and needs no scale
- the price: a clean target malfunctioned once in ten (lookless twice). that is a re-arrive, never a false approval or a false blocker
- the 256-token bound is a backstop, never the test alone: a 4-line look wrote 167 tokens on the clean target, and it clears on its line count. the bound only spares an answer of 256 tokens or more that still lists under 3 lines

## .rework — clean

one pure predicate (`isReviewAnswerLookless`) and two constants.

## .revoke — two-way

internal; no consumer reads the floor.

## .confidence — 70%, since

a bare host may learn to write three short lines and no more. execution compares the look line counts of case9 and case10 against what the box host wrote before the floor is fixed.

## .where

a new `src/domain.operations/review/isReviewAnswerLookless.ts`, read in `getOneReviewAnswerOfBrain.ts`
