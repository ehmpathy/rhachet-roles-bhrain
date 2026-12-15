# F29 — the render mask hides only what ticks

## .the fork
r006.nitpick.3 asks the snapshot mask to treat minutes and hours alike, since a line shows
`<n>m` beside a literal `3h`.
- mask both units
- mask neither
- mask only what ticks

## .taken, why
mask only what ticks. a measured idle rounds a clock that runs while a loaded box runs the suite,
so it must be masked. an hour figure is seeded hours apart by each fixture and rounds the same on
any box; a threshold and a cadence are env constants. to mask them would erase the very contrast
r006.blocker.1 asked to keep (`under the 3h between walks`). `asLearnerRenderStable`'s header
states the split.

## .rework
clean: one regex in a test helper, plus a resnap.

## .confidence — 88%
why not higher: a reader may value a uniform look over the kept contrast.

## .where
`src/contract/cli/.test/asLearnerRenderStable.ts`

## .verdict
open.
