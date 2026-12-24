# S75 — the nudge sits in the case's own expect

## .said

> ok so why are they not in the expect: { defer: { catch: [xyz], nudge: "" } } ?

> why is Voice and Caught not namespaced ?

## .settled

- each case's expect names, per label, the phrases caught and the nudge printed, inline; a
  snapshot apart from the case hides the pair from the reviewer
- test-local types carry their namespace: `ExcusePassageVoice`, `ExcuseLabelCaught`

## .landed

- `asMatchesCited` returns `{ catch, nudge }` per label · every expect rewritten · snapshot removed
