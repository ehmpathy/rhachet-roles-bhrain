# domain.term.choice.reason: learn.walk.idle

## .etymology

`idle` is the host's sense: no work in flight. a seat is never idle while a tool runs, so idle
is read only at a turn's edge.

rejected alternatives:

- `pause` — implies a deliberate act by the seat
- `gap` — used in the definition, but too broad as a term (any interval)
- `away` — implies a human absent, which the hooks cannot observe

## .evidence

- `getOneWalkIdle` returns `{ mins, how }` or `null`, and names the source it read
- `isWalkRearmed` and `getOneWalkDue` each compare idle to `idleMins`

## .invariants

- idle is read at a turn's edge, never mid-turn
- unknown idle is `null`, never 0
