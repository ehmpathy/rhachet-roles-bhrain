---
rework: clean
revoke: two-way
confidence: 80%
verdict: null
---

# F023 — the seen count lives in the record, never the lane stdout

## .the fork

the commander asked for `seen` in place of `look`, and no internal detail at the top level for everyone.

- **A, taken**: rename to `seen`; drop the seen line from the lane stdout; keep the count in `metrics.realized` and the run artifact
- **B**: keep the line, one read deeper in the tree
- **C**: keep the line behind a flag

## .taken — A, since

a reader who needs the count reads the record; a reader who does not is not shown it. B and C keep a line that no default reader acts on.

## .rework — clean

one line in `genReviewOutputStdout.ts`, if the council rules for B or C.

## .revoke — two-way

## .confidence — 80%, since

the commander asked for it in plain words; the word `seen` is his own suggestion.

## .where

`src/domain.operations/review/genReviewOutputStdout.ts`
