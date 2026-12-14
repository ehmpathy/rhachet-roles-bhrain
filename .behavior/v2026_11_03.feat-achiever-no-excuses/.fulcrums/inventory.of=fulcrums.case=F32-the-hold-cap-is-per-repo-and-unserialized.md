# F32 — the hold cap is one count per repo, and its write is unserialized

## .the fork

| option | where the cap of 2 holds lives |
|---|---|
| (a) | one count in `.log/role=achiever/stop.holds.latest.json`, shared by the three stop checks, reset by the next prompt |
| (b) | one count per check and per turn, keyed by session id and turn index, with no reset hook |

## .taken

(a). the hook dispatcher runs the three stop checks at once, so two reads of the same count write
`holds + 1` and the count undercounts by at most two; the cap still bounds the loop, and a lock
would add a lease the hook must outlast. a second session in one repo can spend the first's holds;
the count then falls short of 2 for one turn, and a held stop passes one stop sooner.

## .rework

dirty in part: (b) changes the cap to 2 per check, so a turn can hold up to 6 stops, and the
state key needs the session id the Stop payload carries. callers of the count change shape.

## .confidence

60%. a lost update and a cross-session spend both bias toward a pass, never toward a trap.

## .where

`src/domain.operations/achieve/resilience/setStopHoldState.ts`, `src/contract/cli/goal.ts`
(`setStopHoldCounted`)

## .verdict

taken by the driver; open to the commander's rework
