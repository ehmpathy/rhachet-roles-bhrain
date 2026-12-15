# F34 — a close refusal names the target, not the flag

## .the fork
r011.nitpick.13 (5.3 peer i004) notes that the harness refusal reads `--file '…' sits inside .claude/` at `open` and `the target '…'` at `close`.
- one text at both
- each names the input the caller actually gave

## .taken, why
each names its own input. `open` refuses the `--file` the caller just typed. `close` may take its target from the record `open` stored, with no flag on the close, so a message that named `--file` there would point at a flag the caller never passed.

## .rework
clean: one reason string in `setLearnSectionOnce`.

## .confidence — 85%
why not higher: a close that does pass `--file` would read fine either way.

## .where
`src/domain.operations/learn/setLearnSectionOnce.ts`, `src/domain.operations/learn/getOneLearnTargetRefusal.ts`

## .verdict
disputed at 5.3 peer i004 (r011.n13).
