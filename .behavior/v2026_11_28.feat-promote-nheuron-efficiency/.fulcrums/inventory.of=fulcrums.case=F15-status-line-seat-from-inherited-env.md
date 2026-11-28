# F15 — the bash status line takes the seat from the env it inherits, not the session json

## .the fork

- a. the vision's path: read the session json on stdin, then the harness pid's session file,
     then the parent pid (`/proc`, else `ps -o ppid=`), then the clone's `identity.json`
- b. the env: the status-line command is a child of the harness, as every hook is, so it inherits
     `RHACHET_CLONE_SERIAL`; derive the seat by the one bash bind read (`route.bind.read.sh`)

## .taken

b. measured live in this clone: a child of the harness sees `RHACHET_CLONE_SERIAL`, and the
reader, pinned, printed `🗿 5.1.execution.from_vision, yield, blocked ✋ · feat-promote-nheuron-efficiency`.
b reuses the seat rule every other bind read uses, so the reader cannot disagree with them; a
spends `ps` (a process per repaint on macOS, against #728's no-spawn clamp) and a walk of
rhachet's private on-disk layout.

## .rework

clean: the seat derivation is one call in the reader; a session-json lookup slots in ahead of it.

## .confidence

75%. low because the vision asserted the status line gets no clone env, and a harness build that
scrubs the env would leave a pinned clone's line on the branch bind (wrong route, never a crash).

## .where

`src/domain.roles/driver/skills/route.status.line.sh`

## .verdict

open
