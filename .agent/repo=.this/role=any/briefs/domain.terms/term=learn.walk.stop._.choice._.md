# domain.term: learn.walk.stop

term.chosen   = stop
term.kind     = noun
term.boundary = learn.walk   # one station on a walk, not a hook event
term.synonyms.forbidden:
- step
- station
- checkpoint

## .what

a **learn.walk.stop** is one station on a walk: a fixed key from `WALK_RULES` (one per lens),
what the seat said at it, and its turn. five are owed before close.

🟡 not the Claude Code `Stop` hook event. the hook event is cited as `Stop hook`; the station is
always `walk stop` or `--stop <key>`.

## .refs

- src/domain.operations/learn/walk/Walk.ts (`WalkStop`)
- src/domain.operations/learn/walk/WALK_RULES.ts
- src/domain.operations/learn/walk/getAllWalkStopRefusals.ts

## .reason

- `term=learn.walk.stop._.choice.reason.md`
