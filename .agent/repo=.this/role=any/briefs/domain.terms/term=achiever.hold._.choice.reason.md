# domain.term.choice.reason: hold

## .etymology

the clone is held at the door of the stop: it may not leave until it answers. the word names the refusal as a state with a count and a cap, which a render (the halt) and a status (a goal's `blocked`) both differ from.

rejected:
- `block`: taken by the goal status `blocked`, which names a holder and means a wall, not a refusal
- `halt`: the render of a hold in stderr; the state is the hold

## .evidence

- the verdict kinds are `pass`, `hold`, `capped`: a hold is the middle one, and the cap bounds it
- the hold count is stored per turn and read by both the goal stop gate and the resilience checks

## .invariants

- a hold is counted once per turn, and a human prompt opens a new turn
- the cap ends the hold with a note, and never with a silent pass
