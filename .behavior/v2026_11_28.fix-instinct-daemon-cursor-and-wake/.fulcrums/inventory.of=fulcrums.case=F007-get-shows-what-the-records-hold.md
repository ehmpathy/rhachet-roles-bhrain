# F007 · `get` shows what the records hold; uptime, batch, and spend wait

- **the fork:** (a) `get` renders the vision's full sample: uptime, a per-session cursor and batch, and a `today:` row of asks, cost, cache share, and faults · (b) `get` renders what the extant records hold: this tree's version, respawns this hour against the budget, each owner's liveness and beat, each session's roles, outbox, and clone, each breaker, and the log tail. spend stays with `rhx instinct._.cost`
- **taken:** (b). uptime needs a start time on the owner record, and the owner record is the one-way cross-version contract (F001), so a field added for display alone is a contract change. a batch exists only in the daemon's memory between ticks, and no record holds it. spend is already metered per ask, and `instinct._.cost` reads that meter; a second reader of the same trail inside `get` would duplicate it
- **rework:** clean — `getOneInstinctDaemonStatus` gains fields, and `runGet` gains leaves; the snapshots `instinct._.daemon.get-empty` and `get-tail` move. a start time on the owner record is the one dirty part, and it waits on F001's verdict
- **confidence:** 80% — an operator who asks "is it at work?" reads the beat and the log tail; one who asks "what did it cost?" follows the `spend:` leaf to `rhx instinct._.cost`. the gap left: a long autonomous turn shows no batch size while it is held
- **where:** `5.1.execution.from_vision.yield.md` t16; `src/contract/cli/instinct._.daemon.ts` `runGet`
- **verdict:** awaited
