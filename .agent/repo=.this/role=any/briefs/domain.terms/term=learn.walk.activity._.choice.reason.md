# domain.term.choice.reason: learn.walk.activity

## .etymology

the record holds the edges of a seat's work over time: when it was active and when idle.
`activity` names that whole, of which idle is the read the hook trusts.

rejected alternatives:

- `presence` — implies a live connection; the record holds past edges
- `heartbeat` — implies a periodic signal; the hooks stamp only at turn edges
- `usage` — reads as token or cost usage, claimed by `review.cost`

## .disputes

none raised yet.

## .evidence

- `WalkActivity` — `firstSeenAt`, `lastStopAt`, `promptAt`, `idleBeforeMins`
- `getOneWalkIdle` reads idle from it; `isWalkRearmed` refuses to re-arm when idle is null

## .invariants

- idle is null when no Stop hook came before the prompt; the hook never guesses it
