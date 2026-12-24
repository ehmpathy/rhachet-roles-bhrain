# F29 — a fault at the Stop gate exits 2 at every stop, with no bound

## .the fork

| option | what a fault at a stop check does |
|---|---|
| (a) | exits 2 at every stop until the cause is fixed; a gate that meets its own fault never opens |
| (b) | passes with a loud note once the platform's `stop_hook_active` is set, so a repeat fault cannot trap the clone |

## .taken

(a). a gate that opens on its own fault is the fail-open hazard `rule.forbid.failhide` names; a fault
that repeats is a defect to fix in the gate, and the halt names the path and the fix. the cap of 2
bounds a clean hold, where the clone can act; a fault is not a case the clone can act on.

## .rework

clean: the catch reads `stop_hook_active` from the payload and passes with a note on a continuation.
one branch in the two callers of `asStopFaultText`.

## .confidence

60%. the loop is real if a fault recurs; the cost of (b) is a gate that a malformed payload can pass
on the second stop.

## .where

`src/contract/cli/achieve.resilience.ts`, `src/contract/cli/goal.ts` (`goalTriageInfer`)

## .verdict

taken by the driver; open to the commander's rework
