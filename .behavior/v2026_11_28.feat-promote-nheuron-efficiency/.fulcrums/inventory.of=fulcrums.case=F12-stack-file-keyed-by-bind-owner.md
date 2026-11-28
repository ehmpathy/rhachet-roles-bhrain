# F12 — the stack file is keyed by the bind's owner, not by the branch alone

## .the fork
the vision (case=7) names the stack file `<gitroot>/.route/.stack.<branch>.tsv`, one per branch.
the same case says a push binds through the clone's own bind (its pin), so a pushed route is
pinned to that clone alone.

- (a) one stack per branch, as case=7 names it
- (b) one stack per bind owner, in one dir: `.route/.stacks/<branch>.tsv` for a shell (the
  branch bind), and `.route/.stacks/<branch>.<seat>[.<key>].tsv` for a seated clone (its pin)

## .taken
(b). a stack restores a bind, so it belongs to whoever owns that bind. with (a), two seated
clones on one branch share one stack, and clone beta's pop rebinds beta to a route that clone
gamma pushed.

the dir is the second divergence. the root `.route/` has tracked route artifacts in this repo
(package.install reasons, a goal route), so it cannot be ignored whole, and a consumer's root
`.gitignore` is not ours to edit. one `.stacks/` dir takes a self-ignored `.gitignore` (`*`), as
the pins' `.seats/` dir does, so no stack or pin ever shows as untracked.

## .rework
clean: one transformer (`asRouteStackFilePath`) names the path; a revert to (a) is one line.

## .confidence
85%. the vision text names (a), but its own per-clone bind clause implies (b).

## .where
5.1 execution, #870.
