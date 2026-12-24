# domain.term.choice.reason: verdict

## .etymology

a check judges, and the judge's conclusion is a verdict. the route guard already holds the word for a reviewer's conclusion, and a stop check is the same act on a turn: read the evidence, conclude, then act on the conclusion. one noun names the conclusion of both the stop check and the done check.

rejected:
- `outcome`: taken by the goal, where it means what the goal delivers
- `result`: names any return value, so it names no conclusion

## .evidence

- `StopVerdict` holds a closed set of kinds, each with its own act
- `getGoalGateVerdict` returns one of `done`, `refused`, `timeout`, and the close acts on it

## .invariants

- a verdict is one of a closed set, never a free string
- a verdict drives one act: pass, hold, or refuse
