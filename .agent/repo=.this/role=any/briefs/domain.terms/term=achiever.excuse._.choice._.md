# domain.term: excuse

term.chosen   = excuse
term.kind     = noun
term.boundary = achiever
term.synonyms.forbidden:
- pretext (an excuse is a line the clone wrote in good faith as a reason; a pretext implies bad faith the check never judges)

## .what
one class of line in a clone's reply that stands in the place of a solution: a problem named with no act, or a hand-up with no proved limit. one entry of `excuses.of.abdication.yml` is one excuse. an abdication is the turn-level act of give-up; an excuse is the line that shows it. a stop check grades the excuses of the last turn.

## .refs
- src/domain.roles/achiever/templates/excuses.of.abdication.yml
- src/domain.operations/achieve/resilience/getAllExcusesOfTurn.ts
- src/domain.operations/achieve/resilience/isExcuseAnsweredBySolution.ts
- src/domain.operations/achieve/resilience/isExcuseAnsweredByCharter.ts

## .qualifiers
- `solution`: the check, and the tie, for a problem the clone cures by an act it ran (`act: <command>`)
- `charter`: the check, and the tie, for a hand-up the clone clears by a proved limit (`owed by <holder>: <command>`, with a refusal met or `proof.of.limit.via.charter=<path>`)

## .reason
- `term=achiever.excuse._.choice.reason.md`
