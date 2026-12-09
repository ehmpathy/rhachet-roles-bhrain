# S27 — split said-by, counts-if, labels by excuse kind

## .said

> yes, i like that ; --said-by tool-error · mixes who spoke with how it went · --said-by tool plus --when error ; much better too ; --at anywhere|turn-end · "at" reads as time or place · --counts-if any|last (the match is the turn's last act) ; yes, lets distinguish ; labels "awaits your call", "i will stop", "needs a human" · casual phrases; two of them overlap · name each by its excuse kind: handoff, stop, defer

## .settled

- `--said-by` names only who spoke: clone | human | tool. `--when any|error` names how a tool call went
- `--at` is retired; `--counts-if any|last` says which matches in a turn count (last = the turn's last act)
- each template label names its excuse kind (handoff, stop, defer, …); overlapped shapes are distinguished

## .landed

- `OccurrencePattern` holds saidBy, when, countsIf; `stop.excuses.yml` relabeled: refusal by hook | permission | permission ask | classifier, inability, blocker, handoff, defer, stop