# F33 — a goal that is inflight does not hold the stop

## .the fork

| option | what holds the stop |
|---|---|
| (a) | an ask with no goal, a goal that is `incomplete`, an excuse with no tie; the done check holds a close at set, never at the stop |
| (b) | also any goal that is `inflight` or `enqueued`, until its done check passes |

## .taken

(a). the done check guards the close of a goal at the one moment the clone claims it is done. a hold
on every inflight goal would trap a clone that stops to ask the human a question mid-work, which is
the pause the vision keeps open through `deferred`. the boot shows the open goals, and the stop
holds the order that has no goal.

## .rework

clean: `goal.triage.next --when hook.onStop` already renders the halt for inflight and enqueued
goals; a fourth stop rule in the role is one line, with the shared cap.

## .confidence

55%. wish duty 1 reads as a hold on an open goal; the vision's pause terminal reads as a way out of
it. the call turns on whether a mid-work stop is a legitimate act.

## .where

`src/domain.roles/achiever/getAchieverRole.ts`

## .verdict

taken by the driver; open to the commander's rework
