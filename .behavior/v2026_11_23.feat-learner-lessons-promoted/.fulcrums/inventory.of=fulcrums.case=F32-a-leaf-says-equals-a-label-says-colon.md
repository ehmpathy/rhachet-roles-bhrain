# F32 — a leaf says `=`, a label says `:`

## .the fork
r011.nitpick.5 and .6 (5.3 peer i004) ask that the learner trees use one glyph for the owed step: `get` prints `owed = depth 2`, `open` and `set` print `owed: depth 1`, and one tree mixes `about = …` with `owed: …`.
- one glyph everywhere
- `=` on a leaf that states a fact, `:` on a label over child branches

## .taken, why
keep the split. a leaf (`status = closed`, `about = …`, `owed = depth 2` in `get`) states one value and has no children. a label (`owed: depth 1` in `open` and `set`) heads its `ask:` and `run:` branches. one glyph for both would make a reader guess whether a row has children below it.

## .rework
clean: the glyph sits in a handful of template strings and the snapshots.

## .confidence — 82%
why not higher: the ergonomist's treestruct briefs do not settle `=` versus `:` on a leaf, so the split rests on this repo's own learner verbs.

## .where
`src/contract/cli/learn.via.reflect.ts`, `src/contract/cli/learn.via.walk.ts`

## .verdict
disputed at 5.3 peer i004 (r011.n5, r011.n6).
