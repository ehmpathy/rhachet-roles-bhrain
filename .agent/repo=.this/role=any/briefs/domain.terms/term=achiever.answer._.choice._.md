# domain.term: answer

term.chosen   = answer
term.kind     = noun
term.boundary = achiever
term.synonyms.forbidden:
- tie (a draw, a bond, a tie-break: three senses, none of them "a reply that settles an excuse")
- proof (an answer is the line plus the call that backs it; the word `proof` stays plain english)
- link (the goal tree owns `under`, `blends`, `blockedBy` as its links)

## .what
a reply line that settles a named excuse with a real act, backed by a record of the turn. a solution answer is `act: <command>` with a tool call that ran it; a charter answer is `owed by <holder>: <command>` with a refusal met or a charter read. an excuse is answered when each of its problems has one.

## .refs
- src/domain.operations/achieve/resilience/getAllAnswerShapesOfCheck.ts
- src/domain.operations/achieve/resilience/isExcuseAnsweredBySolution.ts
- src/domain.operations/achieve/resilience/isExcuseAnsweredByCharter.ts

## .reason
- `term=achiever.answer._.choice.reason.md`
