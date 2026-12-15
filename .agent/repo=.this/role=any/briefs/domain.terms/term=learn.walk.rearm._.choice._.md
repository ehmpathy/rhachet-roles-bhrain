# domain.term: learn.walk.rearm

term.chosen   = rearm
term.kind     = verb
term.boundary = learn.walk
term.synonyms.forbidden:
- reset
- retrigger
- reblock

## .what

a lifted walk **rearms** its block when a full `everyMins` has passed since its last prompt and
the seat woke from an idle gap longer than `idleMins`. so a stuck walk returns as a fresh ask,
never as a trap.

## .refs

- src/domain.operations/learn/walk/isWalkRearmed.ts

## .reason

- `term=learn.walk.rearm._.choice.reason.md`
