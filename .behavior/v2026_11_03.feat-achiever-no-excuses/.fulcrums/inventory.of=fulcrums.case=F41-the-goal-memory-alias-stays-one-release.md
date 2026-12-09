# F41: the `goal.memory.*` alias stays for one release

## the fork

`goal.tree` is the canonical term, and `goal.memory` is its forbidden synonym. the published skills `goal.memory.set` and `goal.memory.get` still answer. a peer reviewer grades a synonym in a published contract as a blocker.

- keep the alias for one release: callers of the old verbs keep their calls, and the old name reads as a deprecated face of the new one.
- remove it now: every caller, hook, brief, snapshot and clone that names `goal.memory.*` breaks in one step.

## taken, and why

keep it for one release. the term file declares the dispute and its date, and the new `goal.tree.*` faces are the documented path. a removal in the same release as the rename breaks every live clone, and the harm is real: a stop hook that calls a verb that no longer exists fails closed.

## rework

dirty. callers, hooks, snapshots and briefs were built against the old name, so a swap back to removal touches all of them.

## confidence

70%. the term file already records the dispute, and the reviewer's point (a transition is no dispute outcome) is fair for a long keep. a dated removal in the next release closes it.

## where

- `term=achiever.goal.tree._.choice.reason.md`: the dispute and its resolution
- `src/domain.roles/achiever/skills/goal.memory.set.sh`, `goal.memory.get.sh`

## verdict

open. the commander rules it.
