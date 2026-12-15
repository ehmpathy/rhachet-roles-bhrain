# F21 — seat state stays per tree, with the bound stated

## .the fork
- key each reflection and walk on the seat (a `seat` stamp from the hook payload's `session_id`),
  so a peer seat in the same tree never sees or stalls another's record
- or keep the per-tree key and state the single-seat bound in help and the walk brief

## .taken, why
state the bound. a verb run by hand (`open`, `set`, `close`) has no hook payload, so it has no
`session_id` to stamp; a seat key would need a second identity source the cli does not yet hold.
the reviewer named this fallback as its own fix where no seat id is readable. the move to seat
keys is caught in the harden dream.

## .rework
clean. add a `seat` field, stamp it where the payload carries one, filter in both hooks. no
caller outside the two contracts reads the record shape.

## .confidence — 80%
why not higher: this repo runs several actors in one tree, so the shared-state case is real here,
not hypothetical; a commander may want the key now.

## .where
- `src/contract/cli/learn.via.reflect.ts` (help: `bound =`)
- `src/contract/cli/learn.via.walk.ts` (help: `bound =`)
- `src/domain.roles/learner/briefs/rule.always.take-a-walk-on-a-long-run.md`
- `.dream/v2026_11_27.harden.learner-cli-contracts-after-peer-round-one.md` (row i005 r11 b2)

## .verdict
open.
