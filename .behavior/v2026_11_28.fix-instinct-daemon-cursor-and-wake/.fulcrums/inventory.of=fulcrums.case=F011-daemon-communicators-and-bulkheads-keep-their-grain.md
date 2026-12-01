# F011 · the daemon's stream readers stay communicators, and its per-instinct catches stay bulkheads

- **the fork:** three peer concerns on in-route daemon files ask for a finer grain. (a) keep the grain: the stream readers are communicators whose byte carry is their one job; the walk catch and the PATH probe are bulkheads whose refusal is the answer; the outbox-then-cursor order is clamped by its integration end state · (b) extract `asWholeLinesOfChunk` / `asLineAtOffset`, narrow the walk catch to a closed error set, split the PATH probe by errno, and inject a fault seam between the outbox and cursor writes
- **taken:** (a)
  - stream readers (r3 b5): `getOneInstinctDaemonSlice` and `getOneInstinctDaemonLineAt` are communicators at the fs boundary, not orchestrators; the decode-friction rule grades orchestrators. their offsets are exercised by the slice and line-at integration cases, torn tail included
  - walk catch (r2 n1): a fault in one instinct must not halt the tick for every other instinct and session (vision: no infiloops, no one-bad-instinct halts). the fault is not hidden: it lands as a `fault` event in `daemon.log` with its message; an ask fault (a throw or a passed deadline) counts toward the seat's brain-env breaker before it rethrows (`stepInstinctDaemonTick.ts:452`), so a repeated ask defect opens the breaker and shows in `get`; a fault after the ask leaves the cursor unmoved, so the range is re-judged next tick rather than dropped
  - PATH probe (r2 n2): the question is "can the daemon run `rhx` from this dir". an EACCES dir answers no as truly as ENOENT; the note on `isInstinctDaemonRhxOnPath` records it
  - write order (r8 n3): a clamp needs a fault seam inside `setInstinctDaemonTurnJudged` between two same-repo writes, which `rule.forbid.inject-same-repo-domain-ops` forbids; the order is two sequential awaits under one comment
- **rework:** clean — each is a local extract or a narrowed catch in one file; no contract moves
- **confidence:** 80% — a reader who grades communicators by the orchestrator rule, or who wants every catch allowlisted, would take (b)
- **where:** `getOneInstinctDaemonSlice.ts:74`, `getOneInstinctDaemonLineAt.ts:33`, `stepInstinctDaemonTick.ts` walk catch, `isInstinctDaemonRhxOnPath.ts`, `setInstinctDaemonTurnJudged.ts`
- **verdict:** awaited
