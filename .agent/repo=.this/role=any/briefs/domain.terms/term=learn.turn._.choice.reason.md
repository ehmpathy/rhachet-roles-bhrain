# domain.term.choice.reason: learn.turn

## .etymology

Claude Code and its hooks call one prompt-and-reply exchange a turn; the learner reuses the
host's word so a reader of a hook and a reader of a record mean the same span.

rejected alternatives:

- `round` — overloaded by `route.guard.review` rounds (`i002`)
- `tick` — the supervisor's word for one babysit cron pass
- `cycle` — the learner's own word for the refine-a-role cadence

## .evidence

- `daoLearnerTurn.getOne` returns `null` before a hook has run, which a caller must tell apart
  from turn 0
- `asReflectionsWeighed` and `isWalkTurnSpent` both key on the turn a record carries

## .invariants

- a turn is a whole number ≥ 0; aught else is a corrupt record, never a quiet 0
- a record's turn is ≥ its parent's `openedTurn`
