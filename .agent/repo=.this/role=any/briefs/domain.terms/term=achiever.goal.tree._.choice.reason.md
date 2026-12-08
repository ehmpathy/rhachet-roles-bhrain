# domain.term.choice.reason: goal.tree

## .etymology

a goal rarely stands alone: it serves a parent goal, it shares an act with a peer, and it waits on a prior one. a tree names that shape, and the words `under`, `blends`, `blockedBy` are the three links it holds.

rejected:
- `goal.memory` — it names where goals are kept, not how they relate; the store holds more than memory once the links exist. it stays as an alias for one release so no caller breaks
- `goal.graph` — a blend and a block can in principle close a loop; the tree is the shape the achiever commits to, and a cycle is a fault to refuse, not a state to carry

## .disputes

### dispute: goal.memory — raised 2026-12-06 — status: RESOLVED (alias kept, retired in the next minor release)
- raised.by = peer review of the 5.1 execution
- claim = the skill faces `goal.memory.set` and `goal.memory.get` still carry the forbidden name in a published contract
- counter = a caller that scripts the old name breaks on a rename with no notice; the new faces `goal.tree.set` and `goal.tree.get` ship beside them
- resolution = the alias stays for one release, then the old faces are removed; the new faces are the contract from today

## .evidence

- the blueprint (part 13): `goal.tree` replaces `goal.memory`; the record gains the three links
- the record reads a goal written before the tree with no links, so the links are optional on read (integration: `setGoal.tree.integration.test.ts`)
- F26: the links and the two faces land; the verbs whose contract is unseen wait

## .invariants

- a status change keeps every link the goal already holds
- a goal with no link reads as it did before the tree
