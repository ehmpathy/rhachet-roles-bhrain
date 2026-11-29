# F006 · the hand run asks every instinct in-process; the soft child is retired

- **the fork:** (a) keep the per-stop soft child (`--when hook.onStop.say`), now reached only by the hand run, which spawns it detached for each soft entry · (b) the hand run asks hard and soft entries in one in-process pour, prints each soft nudge, and the soft child, its argv (`hook.onStop.say`, `--then`), and the ops only it called are deleted
- **taken:** (b). the hooks press the daemon's doorbell, so no stop spawns the child any more; the hand run is a human at a terminal who wants each verdict at once, which a detached child cannot print. the vision names one asker per turn (the daemon), and the hand run's own doc already said it stays synchronous
- **rework:** clean — the hand run's caller set is one cli verb; a revert restores five files from git and one branch in `stepInstinctsOfRole`. no state shape, no hook, no consumer reads the retired flag
- **confidence:** 85% — the one cost: a soft hand ask now waits on the brain in the terminal, where before it returned at once and left the verdict to a trail no one read
- **where:** `5.1.execution.from_vision.yield.md` t18; self review `has-pruned-backcompat`
- **verdict:** awaited
