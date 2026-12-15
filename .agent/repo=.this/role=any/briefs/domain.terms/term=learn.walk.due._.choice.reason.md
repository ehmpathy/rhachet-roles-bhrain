# domain.term.choice.reason: learn.walk.due

## .etymology

`due` is the walk's verb (`rhx learn.via.walk due`) and the plain sense: owed now, by cadence.

rejected alternatives:

- `ready` — names the seat's state, not the cadence
- `overdue` — names lateness; the walk has no deadline, only a cadence
- `owed` — the step frame's word (`learn.step`: what an open walk owes next)

## .evidence

- `getOneWalkDue` returns `{ due, why }`, with a hint per not-due cause
- the hooks-off branch is clamped by walk integration `[case11]`

## .invariants

- hooks off ⟹ not due
- no idle baseline ⟹ not due, with the hint to wait a turn
