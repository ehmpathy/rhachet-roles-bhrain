# domain.term.choice.reason: learn.walk.rearm

## .etymology

a lifted block is disarmed; to rearm is to set it to fire again. the word pairs with the stall
cap that lifts it.

rejected alternatives:

- `reset` — reads as a wipe of the walk's stops; the stops are kept
- `retrigger` — implies the block fires at once; a rearm only allows it to fire
- `reblock` — names the effect, not the state change

## .evidence

- `isWalkRearmed`: false while stalls ≤ `stallsMax`, false until `everyMins` and a fresh idle

## .invariants

- a walk under the stall cap never rearms (it was never lifted)
- unknown idle never rearms
