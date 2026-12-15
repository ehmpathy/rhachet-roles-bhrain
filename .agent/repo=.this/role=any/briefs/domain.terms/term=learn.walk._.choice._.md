# domain.term: learn.walk

term.chosen   = walk
term.kind     = noun
term.boundary = learn   # the learner's skills, where a long run zooms out
term.synonyms.forbidden:
- break
- pause
- retrospective

## .what

a **learn.walk** is one zoom-out pass a seat takes on a long run: five stops, one per turn, then
a close that captures what it saw into the journal. `learn.via.walk` records it; the Stop hook
opens a due walk and blocks until each stop lands, then lifts after its stall cap.

## .refs

- src/domain.operations/learn/walk/Walk.ts
- src/domain.operations/learn/walk/daoWalk.ts
- src/contract/cli/learn.via.walk.ts

## .reason

- `term=learn.walk._.choice.reason.md`
