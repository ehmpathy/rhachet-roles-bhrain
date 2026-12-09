# domain.term: hold

term.chosen   = hold
term.kind     = noun
term.boundary = achiever
term.synonyms.forbidden:
- block (a block is a goal status that names a holder; a hold is the stop check refusal of a stop)
- halt (a halt is the render of a hold; the hold is the state)

## .what
a stop that a check refuses: the clone ends its turn and the check sends it back to the work, with the line, the why, the cure, and the answers the check accepts. a hold is counted per turn and capped, so a clone that cannot reach the named move meets the cap, not a loop.

## .refs
- src/domain.operations/achieve/resilience/getStopHoldState.ts
- src/domain.operations/achieve/resilience/setStopHoldState.ts
- src/domain.operations/achieve/resilience/setStopVerdictOfResilience.ts

## .reason
- `term=achiever.hold._.choice.reason.md`
