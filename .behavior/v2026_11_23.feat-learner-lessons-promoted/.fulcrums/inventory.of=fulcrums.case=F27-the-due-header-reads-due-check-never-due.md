# F27 — the due header reads `(due check)`, never `due`

## .the fork
two 5.3 lanes (r004.nitpick.1, r006.nitpick.4) ask the `learn.via.walk due` header to echo the
typed command, `📜 learn.via.walk due`, as every other learner verb does.
- echo the verb, for consistency and copy
- keep `(due check)`

## .taken, why
keep `(due check)`. the verdict line `walk due` is what a cron, a hook, or a grep keys on. a header
that holds `learn.via.walk due` holds that same string, so every not-due run would read as due.
a false verdict read costs more than one header that breaks the pattern.
`src/contract/cli/learn.via.walk.ts:178` states the reason inline. the reflect `get` header, the
other half of r004.nitpick.1, was repaired: it echoes the typed command.

## .rework
clean: one string, plus its snapshots. a rename of the verdict to a token no header can hold
(e.g. `walk is due`) would let the header echo the verb.

## .confidence — 85%
why not higher: the verdict could instead be renamed, which would serve both asks at once.

## .where
`src/contract/cli/learn.via.walk.ts`

## .verdict
open.
