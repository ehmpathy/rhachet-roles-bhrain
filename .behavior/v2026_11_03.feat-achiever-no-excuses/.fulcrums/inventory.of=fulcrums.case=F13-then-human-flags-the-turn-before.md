# F13 — `--then-human` flags the turn before a matched reply

## .the fork

how `reflect.on.patterns` grades its patterns against a human's reply:

- a flag on the same skill, `--then-human '<regex>'`, repeatable
- a separate skill that reads replies alone
- a `--said-by human` pattern with a cross-turn `counts-if` value

## .taken

`--then-human`, repeatable, case-blind. a main-thread prompt that matches marks the PRIOR turn as replied; the report gains a `replies` section: caught per label, and the uncaught turns with their last words and the reply. a replied turn that ended with no words is counted apart: no prose pattern can catch a turn the human cut into.

## .why

- the reply is a grade OF the patterns, not one more pattern; a `said-by human` pattern counts the reply's own turn, the wrong turn
- one read of the corpus serves both the tallies and the grade
- the flag reads as its sense: the clone said X, then the human said Y

## .rework

clean: one flag name in the cli and its usage. the report shape (`replies`) would carry over to any name.

## .confidence — 80%

the flag name is a best guess; `--graded-by`, `--reply` were peers. the semantics (prior turn, main thread only) are near certain.

## .where

- `src/contract/cli/reflect.on.patterns.ts`
- `src/domain.operations/reflect/occurrences/getOneOccurrenceReport.ts`
- `src/domain.operations/reflect/occurrences/formatOccurrenceTree.ts`

## .verdict

settled by the driver, 2026-12-06, under the delegation of S42. the skeptic's pass: the semantics
were near certain; only the name was open. `--then-human` reads as the sense (the clone said X,
then the human said Y), and F16 already leans on it as the miner, so a rename now would rework a
settled peer for no gain
