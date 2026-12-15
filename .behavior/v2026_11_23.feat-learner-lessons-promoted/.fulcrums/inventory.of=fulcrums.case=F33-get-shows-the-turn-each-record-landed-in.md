# F33 — `get` shows the turn each record landed in

## .the fork
r011.nitpick.9 (5.3 peer i004) reads `(turn 0)` on each `get` row as internal state.
- drop the turn from `get`
- keep it

## .taken, why
keep it. the one-record-per-turn refusal names the turn (`… was recorded in this turn (turn N): one stop per turn …`). a human who meets that refusal checks it against `get`; with no turn on the rows, the refusal could not be checked from any surface.

## .rework
clean: two template strings and the snapshots.

## .confidence — 80%
why not higher: a seat rarely reads the turn unless it meets the refusal.

## .where
`src/contract/cli/learn.via.reflect.ts` (`get`), `src/contract/cli/learn.via.walk.ts` (`get`)

## .verdict
disputed at 5.3 peer i004 (r011.n9).
