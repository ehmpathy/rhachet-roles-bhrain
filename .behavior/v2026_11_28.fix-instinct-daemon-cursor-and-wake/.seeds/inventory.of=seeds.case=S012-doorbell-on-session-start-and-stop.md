# S012 · doorbell on session start and stop

## .said
why would it only be on stop? is there a sooner point that we can turn on the daemon? maybe on session start and on stop?

## .settled
- the doorbell is pressed by two hooks: session start and stop; both idempotent
- session start registers the session before its first turn; the daemon then watches the transcript on its own tick, so judgment never waits on a stop
- stop stays: it refreshes the record, revives a dead daemon, and is the one point a held flag delivers

## .landed
| artifact |
|---|
| 1.vision.yield.md |
| 1.vision.experience.case=1.session-start-spawns-the-daemon.md |
| 1.vision.experience.case=2.long-run-reads-only-new-bytes.md |
