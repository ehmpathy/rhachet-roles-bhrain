# F42: the extant tests that changed a criterion follow the wish

## the fork

five extant tests changed what they assert: a complete open goal holds the stop (not a silent pass), a goal cannot be created as `fulfilled`, a prose gate owes a stated why to close, `blocked` owes a stated reason that names its holder, and the "if blocked, run … blocked" hint is gone from six snapshots. restore each old assertion and make the new rule opt-in, or keep the new criterion?

- restore: the old tests keep their intent, the new rule is additive.
- keep: the wish bars "blocked on X" from the end of a turn and owes a done check before a close, so the old assertions pinned the defect.

## taken, and why

keep, with each change listed in the preserved-intentions review beside its vision case. an opt-in rule would leave the default path the one the wish forbids: a clone that closes a goal on a gate no one ran, or ends a turn on "blocked".

## rework

clean. each rule is one check in `setGoal.ts`, `setGoalStatus`, or one render; a reversal flips the assertions named in the review and their snapshots.

## confidence

80%. the wish and the vision cases state the laws; the remainder is whether the commander wants the hint kept as a softer cue.

## where

- `.behavior/v2026_11_03.feat-achiever-no-excuses/review/self/for.5.3.verification._.has-preserved-test-intentions.md`

## verdict

open. the commander rules it.
