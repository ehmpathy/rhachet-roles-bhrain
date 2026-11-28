# domain.term: instinct.nudge

term.chosen   = nudge
term.kind     = noun
term.boundary = instinct
term.values:
- soft         # the concerns are said to the seat; the stop proceeds
- hard         # the stop is held until the seat answers; earned by a replay rate ≥ 0.9
term.synonyms.forbidden:
- block        # names only the hard value
- severity     # `route.guard.review.absorption.concede.severity` grades a concession's harm
- level        # `route.guard.level` names a review tier

## .what

how an instinct's concerns reach the seat. a `hard` entry with no replay rate at or above 0.9 runs
as `soft` (fulcrum F046), since a held stop that cries wolf teaches the seat to skip it.

## .refs

- src/domain.operations/instinct/asInstinctNudgeEffective.ts   # INSTINCT_HARD_GATE_RATE
- src/domain.operations/instinct/asInstinctNudgeText.ts

## .reason

- `term=instinct.nudge._.choice.reason.md`
