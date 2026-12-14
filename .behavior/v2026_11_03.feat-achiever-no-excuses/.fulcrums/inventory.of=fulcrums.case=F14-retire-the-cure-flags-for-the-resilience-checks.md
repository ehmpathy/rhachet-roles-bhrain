# F14 — retire the goal-store `--cure.*` flags; clamp 2 is the resilience checks

## .the fork

- (a) keep clamp 2 as the blueprint drew it: `goal.triage.infer` gains `--cure.via dispatch|charter`
  and `--cure.await`, and a blocked goal with no cure holds the stop
- (b) retire the flags; clamp 2 is the two onStop checks of F12, `achieve.resilience.via.solution`
  and `.via.charter`, which read the reply, not a goal record

## .taken: (b)

- a cure flag is a promise on a record. a promise with a future hour ties naught (F12): that shape
  passed the pioneer's first check with no work behind it, and the port exists to close it
- `cure` is retired as a key (S33); the reply-line key is `solution:`
- the checks hold the stop on the words a turn ends with, which is where an excuse lives. a goal
  record that says "dispatched" cannot prove a dispatch; a tool call of the same turn can
- one mechanism, not two: the excuse template (`excuses.of.abdication.yml`) is the list both
  checks read, so a widened entry tightens both

## .what changes

- the blueprint drops `GoalCure.ts`, `asGoalCure`, `isGoalBlockedWithoutCure`, and both flags
- F1 (the hour as a follow-up deadline in minutes) and F9 (a cap of two holds) re-home: the hour
  rides a dispatched task, not a goal flag; the cap of two holds applies to the resilience checks

## .rework: clean

no code in `src` reads or writes a cure flag; the flags exist only in the blueprint prose

## .risk: none

a stop check reads the local transcript; no credential, no prod write

## .confidence: 85%

- the checks are ported from a live pioneer (F12), so the shape is proven in use
- below 93%: the port is read from the pioneer's header, not yet its body, and the `solution: <slug>`
  tie waits on bhrain #863

## .where

- `3.3.1.blueprint.product.yield.md` — the 5.1 plan, clamp 2
- F12 · S33 · S34 · S35
