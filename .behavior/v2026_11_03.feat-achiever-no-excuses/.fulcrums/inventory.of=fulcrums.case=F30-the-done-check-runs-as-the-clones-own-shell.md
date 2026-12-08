# F30 — a goal's done check runs as a shell command, with the clone's own reach

## .the fork

| option | what bounds a done check |
|---|---|
| (a) | the check is a bash command that runs under a 15 s timeout, with the reach the clone holds |
| (b) | the check is graded against the permission allowlist before it spawns, so it names only what the clone could run directly |

## .taken

(a). the clone already holds a shell and can run any command the allowlist permits; a done check
adds no reach the clone lacks, as the hook runs under the same account. (b) couples the achiever to
the allowlist's internals and rejects a legitimate check that the allowlist words differently.

## .rework

clean: one call to the allowlist's lookup before the spawn, with a refusal at set that names the
command.

## .confidence

55%. the reviewer's concern is a prompt-injected clone; the paved `rhx` skills that are
pre-approved make a gate a second door to a command the first door would also allow.

## .where

`src/domain.operations/goal/getGoalGateVerdict.ts`

## .verdict

taken by the driver; open to the commander's rework
