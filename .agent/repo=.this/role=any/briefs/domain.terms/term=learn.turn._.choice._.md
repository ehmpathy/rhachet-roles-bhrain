# domain.term: learn.turn

term.chosen   = turn
term.kind     = noun
term.boundary = learn   # shared by reflect and walk, not owned by either
term.synonyms.forbidden:
- round
- tick
- cycle

## .what

a **learn.turn** is one prompt-to-Stop span of a seat, counted by the learner hooks. a whole
number ≥ 0, kept per skill in `.turn.json`; `null` before any hook has moved it.

every record a learner skill writes (a depth, a wide, a walk stop) carries the turn it landed
in, so a hook can ask "did this turn add a record?"

## .refs

- src/domain.operations/learn/daoLearnerTurn.ts
- src/domain.operations/learn/reflect/Reflection.ts (`openedTurn`, `turn` per record)
- src/domain.operations/learn/walk/Walk.ts (`openedTurn`, `turn` per stop)

## .reason

- `term=learn.turn._.choice.reason.md`
