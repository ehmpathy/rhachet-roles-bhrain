# F17 — the split of pr #877: one efficiency pr, one pr per effect

## .the plan

| pr | base | closes | contains |
|---|---|---|---|
| P1 effic | main | #860 | the five fronts at stock output (each delegates via `rhx <skill>` where stock prints through it, branch bind only, no pin), the `cli/route.drive` subpath, the batched diff (item 21), the boot `not:` for skill tests and snaps, the 8KB stdin cap |
| P2 | P1 | #868 | unbound branch silent at hook, no symlink follow, vendor-dir binds ignored |
| P3 | P1 | #879 | the front output with no `🪨 run solid skill` header, driver and learner |
| P4 | main | #871, #872 | bind per clone and per driver: pin, `--bind-key`, owner mark, the stone-verb `--route` refusal |
| P5 | P1 + P4 | #880 | `route.mutate.guard.sh` and the fronts read the pin (a new exit 2) |
| P6 | #728 + P4 | #881 | the bash status line pin read and the ` · slug` suffix |
| P7 | P4 | #870 | `route.stack push · pop · get` |
| P8 | P1 | #869 | `driver/mech.yml`, `learner/mech.yml` (generic `on:`), the rsync include, the mech clamp |

## .the calls best-guessed

1. **`route.drive --route X` reads any route is no deviation from stock**: on main no verb checks `--route`. it is a choice inside P4 (which verbs refuse), so it rides P4's decisions, with no task of its own
2. **the frame drop is wider than the learner**: every hook on main runs through `rhx`, which prints the header; every front prints without it. so P3 covers all five fronts, not the learner alone
3. **no split pair for #860 or #868**: #860 is already `kind: behavior.effic` (closed by P1); #868 is already `kind: behavior.effect` (closed by P2); its "drop it so the front matches stock" branch is what P1 ships
4. **the boot token cut** is #728's hunk; P1 carries only the two lines that stand alone on main (`skills/*.test.ts`, `skills/__snapshots__/**`)
5. **#877 closes** as superseded once P1 to P8 are open

## .rework

clean: each call is a regroup of commits or one more task push.

## .confidence

70%. low because calls 1 and 3 read the director's words against the issue text, and P1's parity with `rhx` output is new work (the fronts today match the stock skill file, not the `rhx` wrapper).

## .where

pr #877, `beav/feat-promote-nheuron-efficiency-on-728`

## .verdict

open
