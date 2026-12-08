# F28 — the repo filter cannot part a repo name that extends another after a hyphen

## .the fork

| option | how `isTranscriptOfRepo` matches a session to a repo |
|---|---|
| (a) | by the project dir slug, which flattens `/`, `.`, `_`, and `-` to one glyph; a name that extends another after a hyphen reads as a dir inside it |
| (b) | by the `cwd` each transcript record holds, which is exact |

## .taken

(a), with the limit stated in the operation's header. the slug is the only fact the match reads
without a file open; (b) opens every transcript to part two names, on a corpus of thousands.

## .rework

clean: the match reads the first `cwd` of a transcript once, then compares path parts. the callers
pass the same inputs.

## .confidence

65%. a repo pair whose names share a hyphen prefix is common in this org, so the limit bites; a
read scoped to one repo of such a pair counts the longer name's sessions too.

## .where

`src/domain.operations/reflect/occurrences/isTranscriptOfRepo.ts`

## .verdict

taken by the driver; open to the commander's rework
