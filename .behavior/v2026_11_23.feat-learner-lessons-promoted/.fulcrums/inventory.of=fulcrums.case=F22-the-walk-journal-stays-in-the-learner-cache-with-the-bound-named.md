# F22 — the walk journal stays in the learner cache, with the bound named

## .the fork
- move the default walk journal to a tracked path, so it outlives the tree
- or keep it beside the walk state in the gitignored learner cache, and name the bound at close

## .taken, why
keep it, and name it. a tracked default would write a journal into every repo that enrolls the
learner, a file that repo never asked for. `close` now prints `bound = the default journal is
gitignored …` whenever no `--file` was passed, and the walk brief says the same, so the seat
chooses with the fact in view. the containment check refuses `.agent/.cache/` for a `--file`
but allows the learner's own cache dir, so the default still lands.

## .rework
clean. change the default in one place (`asLearnPathShown` call in `learn.via.walk.ts`), drop the
`bound` line, and the containment allow for the learner's own dir.

## .confidence — 82%
why not higher: this repo works in worktrees, so a seat that never passes `--file` loses each walk
with its tree; a commander may prefer the tracked default.

## .where
- `src/contract/cli/learn.via.walk.ts` (`runClose`, help)
- `src/domain.operations/learn/getOneLearnPathRefusal.ts` (`DIR_OWN`)

## .verdict
open.
