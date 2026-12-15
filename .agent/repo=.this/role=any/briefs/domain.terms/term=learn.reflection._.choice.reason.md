# domain.term.choice.reason: learn.reflection

## .etymology

the promoted lesson is named *reflect seven deep, seven wide*; the skill is `learn.via.reflect`.
`reflection` is that verb's own noun, so the record and the act share one root.

rejected alternatives:

- `retro` — names a team ceremony over a period of work, not one pass over one correction
- `postmortem` — names an incident write-up; a correction is no incident, and the term implies
  blame analysis the lesson does not perform
- `reflect` as a noun — overloads the verb the skill is named for

## .disputes

none raised yet.

## .evidence

- the lesson brief `rule.always.reflect-seven-deep-seven-wide` (bhrain/role=learner) names the act
- `Reflection.ts` — the shape: `depths`, `wides`, `stalls`, `openedTurn`, `closedAt`
- scenario: a peer corrects the clone → `rhx learn.via.reflect open --about '…'` → one depth or
  wide per turn → close once whole (`isReflectionWhole`) → the lesson lands in the journal

## .invariants

- a reflection closes only when whole: seven depths, seven wides, and the solid floor
- one depth or wide lands per turn; a second in one turn is refused
- an open reflection carries its marker on disk before its json; a closed one drops the marker
  after its json lands
