# domain.term.choice.reason: turn

## .etymology

a human and a clone take turns: the human speaks, the clone works until it yields, then the human speaks again. one turn is the clone's side of that exchange, opened by a prompt and closed by the next.

rejected:
- `round` — this repo already uses it for one pour of a review guard
- `exchange` — it reads as a message pair, while a turn holds many tool steps

## .evidence

- the fold, the key, the last-words read, and the stop check all share the one shape, `TranscriptTurn`
- a turn that ends on words differs from a turn that ends mid-act, and the report counts both

## .invariants

- a turn opens at a human prompt and holds no other human prompt
- a turn shared by two files of one session counts once
