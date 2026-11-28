# F10 — the stock mutate guard reads the clone pin, through one bash bind read

## .the fork
the patch makes the typescript bind reads pin-first. stock `route.mutate.guard.sh:79` finds the bind
with `find . -path ./node_modules -prune -o -name ".bind.${BRANCH_FLAT}.flag"`, branch flag alone,
and the nheuron fronts' `route.bind.index` does the same. neither the patch nor the mods touch the
stock mutate guard. after #871, a pinned clone's passed stones go unguarded by the mutate guard.

- (a) leave the stock mutate guard branch-only (patch parity); a pinned clone's route is unguarded
- (b) one bash bind read, sourced by the stock mutate guard and every front, pin-first

## .taken
(b). (a) ships a hole the bind change itself opens: #871 exists so a clone works its own route, and
the guard that protects passed stones would watch another one. the read order equals the typescript
order, so every reader of the bind agrees. it also replaces the stock `find .` walk (820-879 ms cpu
live) with the index, so the stock path gets the bind-index cure too.

## .rework
clean: the stock skill sources one file; a revert restores its `find`.

## .confidence
80%. a behavior change outside every nheuron suite; it owes its own red-before / green-after case,
and a decision line in the pr body.

## .where
5.1 execution, #871 / #872.
