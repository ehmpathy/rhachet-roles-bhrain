---
rework: clean
revoke: two-way
disputes: enroll-impl-arch-defects/i002/blocker.3
confidence: 85%
verdict: upheld by the shepherd, S006
---
# F11 — a refusal is its text

- **the fork**: each check returns a typed verdict, and one renderer turns it into words, with `Cascade` and `Fulcrum` as domain objects · or each check returns the refusal's text, or null
- **taken, and why**: the text. each has one caller, and that caller throws it. what a second reader does need as data is already data: `getAllCascades` returns typed cascades and `getAllDisputesUnsure` typed disputes, and the halt renders both
- **rework, and why**: clean: the reads (`asProofAnswer`, `asDocWithHead`, `asFulcrumRevoke`) are typed and apart from the words, so a verdict type would sit between the two and move no check
- **revoke, and why**: two-way: no text a driver reads, and no file they write, would change
- **confidence, and why it is not higher**: 85%. the shipgate, built in another repo, may want `is this cascade ready to be sent` as data. it reads the files today, so the need is a guess

## the proof

- reachable: yes. a later part could want the verdict as data
- rational: no. no caller wants it today: each of the two refusals has one caller, which throws it
- relevant: no. the promise is "an answer whose tests are open or fail is refused, before it is on record"; the form of the value in between is not in it
- baseless: no. each caller was read: `setStoneAsConcernAbsorbed.ts` for both refusals, `getOneRouteDriveBlockerMessage.ts` for the two lists
- orphaned: no. none, there is no work until a second caller asks for it
