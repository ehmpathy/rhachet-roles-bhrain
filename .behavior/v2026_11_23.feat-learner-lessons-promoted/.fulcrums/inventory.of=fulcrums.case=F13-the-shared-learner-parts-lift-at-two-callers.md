# F13 · the shared learner parts lift at two callers

## .the fork

`asLearnerOwedStepLines`, `asLearnerArgsParsed`, `asLearnCauseWords`, `daoLearnerTurn`, and
`getOneLearnerHookPayload` each have two callers today (walk + reflect). `rule.prefer.wet-over-dry`
asks for three before a lift. the choices:

- (a) inline each back into both callers, lift on the third
- (b) keep the lift

## .taken

(b).

- the two callers are not two features that happen to look alike; they are two skills of one
  role that must render, parse, and refuse identically. a drift between them is a defect the
  role's readers would see (`rule.forbid.duplicate-format-tree-operations`,
  `rule.require.single-source-of-truth-for-render`, both blockers here)
- the r1 peer lane flagged the opposite defect in the same round: `asClip` / `asWords` left
  duplicated. so to inline these would trade a nitpick for a blocker
- a third caller is named: `learn.terms.hook` already reads `asLearnerHeaderLines` and the args
  parse, and the toggle for the walk hooks mirrors it

## .rework

clean. each lift is one file with two imports; to inline it is a copy back.

## .confidence

85%. why not higher: two is under the rule's three, and the rule says so plainly.

## .where

`src/domain.operations/learn/asLearnerOwedStepLines.ts` · `asLearnerArgsParsed.ts` ·
`asLearnCauseWords.ts` · `daoLearnerTurn.ts` · `getOneLearnerHookPayload.ts`

## .verdict

best-guessed; disputed against r4 nitpick.1 and r5 nitpick.3, open to the commander.
