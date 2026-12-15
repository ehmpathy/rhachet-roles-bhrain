# rule.require.price-every-guard.example=one-call-one-stop-2026-11-17

the case behind `rule.require.price-every-guard`.

## .what happened

by 2026-11-17 a director seat had grown its hooks one correction at a time. each cure added a check, and none stated a cost.

| read | figure |
|---|---|
| one plain tool call, hook cpu | ~1.1 s |
| one stop, hook wall | ~8 s |
| a plain `rhx goal.tree progress` | 15 to 25 s, nearly all of it hooks |
| a stop check cut at its bound | its verdict lost in silence |

no single guard was slow enough to name. the sum was the defect.

## .the cure

the role now holds `role=director/hooks.yml`: per rule, its event, its `wallMs` and `cpuMs`; per event, a total. the dispatchers measure each run into the hook ledger, a watcher compares the ledger to the lines, and the board shows the box's hook cpu per hour with the top seat and the top rule named.

this brief is the law behind it: a guard is priced in the change that adds it.

## .the tell

a correction that ended in "add a check" with no cost beside it. the check landed, the line did not, and the seat paid the difference on every call.
