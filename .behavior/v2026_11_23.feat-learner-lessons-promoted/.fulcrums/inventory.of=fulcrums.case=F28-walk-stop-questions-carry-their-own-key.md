# F28 — walk stop questions carry their own key

## .the fork
r006.nitpick.2 reads `ask: feel: what do you notice…` as a double colon.
- strip the `<key>:` prefix from each question in `WALK_RULES.stops`
- strip it only in the owed-step render
- keep it

## .taken, why
keep it. the `--help` list renders each question bare (`learn.via.walk.ts:583`,
`${index + 1}. ${stop.question}`), so the prefix is the only name a stop has there. a strip at the
source leaves five unnamed questions in help; a strip at one render forks one source into two
texts. `ask:` is a label and `feel:` opens its value.

## .rework
clean: add the title to the help render, then strip the prefix at the source.

## .confidence — 80%
why not higher: the help render could name the stop itself, after which the strip is free.

## .where
`src/domain.operations/learn/walk/WALK_RULES.ts`, `src/contract/cli/learn.via.walk.ts`

## .verdict
open.
