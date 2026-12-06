# F23 — a failed `--open` is reported on each stream

## .the fork

when `--open <editor>` fails, init reports it twice:
- on **stderr**, a warn: `could not open the wish in <editor>`, with the `wish:` path and a `fix:`
- on **stdout**, the footer's wish leaf: `could not open in <editor>; open it by hand`

the snapshot lane (r011, i003, nitpick 2) reads both back to back at a terminal and asks for one.

| option | cost |
|---|---|
| **a** keep both: each stream states the failure on its own | a human at a terminal reads it twice |
| **b** drop the warn, keep the leaf | stderr is silent on a failure; a run with stdout piped away (`> /dev/null`, a hook that shows only stderr) never learns the open failed |
| **c** drop the leaf to a bare `open it by hand` | stdout no longer says WHY the wish is unopened, so a stdout-only reader cannot tell a failure from no `--open` at all |

## .taken, and why at the time

**a.** each stream must read alone (`rule.forbid.stdout-on-exit-errors` routes failures to stderr;
the footer is stdout's own record of the wish). the leaf and the warn already differ in role: the
warn carries the `fix:`, the leaf only marks the wish as unopened, with its cause. the run still
exits 0 with the route laid, so neither is an error header.

## .rework

**clean.** one string in `computeFooterOutput.ts` and two snapshot lines.

## .confidence — 75%

a terminal reader sees the duplication; the guard is for the reader who sees one stream.

## .verdict

open.
