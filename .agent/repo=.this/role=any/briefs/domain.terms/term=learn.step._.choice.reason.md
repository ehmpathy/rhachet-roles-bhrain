# domain.term.choice.reason: learn.step

## .etymology

the frame is shared by two skills whose units differ (depth · wide · stop · close); `step` is
the one plain word that covers all four, as in "the next step".

rejected alternatives:

- `action` — names an act the seat does, not the record owed
- `todo` — reads as a task list entry

## .evidence

- `asWalkOwedStep` returns `stop N of 5, <key>` or `close`
- `asLearnerOwedStepLines` renders the same three leaves for reflect and walk

## .invariants

- a closed reflection or walk owes no step (`null`)
- a walk's step is a stop until five stops land, then the close
