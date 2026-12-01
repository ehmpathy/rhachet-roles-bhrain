# F022 — the 5.3 i007 points that hold as built, and the changed values that await the human

- **the fork:** r12 (enroll-verif-test-intent, i007, its last round) grades every expected value that differs from HEAD as a blocker, since no verdict from the human stands behind it. (a) revert each value to HEAD and bend src to fit · (b) keep each value, trace each to the wish or to a prior peer ask, and hand the keep-or-revert call to the human
- **taken:** (b). each value either follows the wish (the daemon replaces the per-stop child) or a peer ask on this route. a revert would reopen the ask that moved it. the reviewer names this call as the human's own: "do you accept specific ones as deliberate contract changes?"
- **rework:** clean — each value is copy or a test expectation; a revert is one file and one snapshot per row, no state shape, no consumer
- **confidence:** 80% — the cost: the human may want some of the copy rewrites back
- **where:** `.reviews/peer/5.3.verification._.review.i007.cdb4e72973a796b80e.r012._.given.by_peer.enroll-verif-test-intent.md`
- **verdict:** awaited

the ordinals follow the given's own order: items 1-9 of its first two sections, then each bullet of its `changed criteria` section (blocker.10-33). blocker.3, .7, .8 and .33 were repaired, not disputed.

### blocker.1 — t11 runs on a turn with the `?` stripped
- read: r10 asked for it. `5.3.verification._.review.i006.a2b657dee2e146299e.r010._.given.by_peer.enroll-verif-snapshot-coverage.md:26` "t11 accepts a verdict or a brain fault as a pass. That is the failhide pattern". the strip makes every t11 trail a deterministic skip (`blackbox/skeptic.instinct.journey.acceptance.test.ts:1257`), pinned per slug
- read: the brain path still runs in t8: a real verdict lands in the outbox (`:850`) and is delivered on the next stop (`:863`)
- follows: t11's subject is the skip trail; the brain path is t8's

### blocker.2 — the dispatcher mask hides the `input` blob
- read: `blackbox/.test/asDispatcherMetadataMasked.ts:5-9` "the tail is rhachet's bytes, never this repo's, so a snapshot that pins them raw freezes a dump no change here can clean". the reviewer confirms two cases re-pin the `[args]` line
- follows: the blob is upstream's contract, not this repo's

### blocker.4, .5, .9 — the soft child, its loop guard, and `output.nudge.json`
- read: F006 retires the per-stop soft child and its argv (`inventory.of=fulcrums.case=F006-hand-run-asks-soft-in-process.md`); the wish replaces it with the daemon that wakes via `rhx clone say`, with onStop as the fallback
- read: the new mechanism holds its own locks. a soft hook exits 0 (`journey:833`ff), a re-held stop never holds and keeps the verdict (`:858`), a fresh stop delivers the held verdict with exit 2 and clears the outbox (`:863`, `:1029`), and the no-clone reason is a daemon log line (`:853` `say.no-clone journey-t8 * 1 verdict waits for the stop`)
- follows: the old locks guarded code that no longer exists; the behavior they named is locked under its new mechanism

### blocker.6 — a retry of a failed verdict write under a different range
- read: `src/domain.operations/instinct/daemon/asInstinctAskKey.ts:3-6` "the cursor moves only once a verdict lands, so a retry reads from the same offset". a retry under a different `from` cannot occur, since `from` moves only after a verdict lands
- read: the same-`from` retry is locked at `setInstinctConcernsFlaggedOnce.integration.test.ts` `[case3]`
- follows: the deleted case modeled a state the cursor cannot reach

### blocker.10-32 — changed copy, layout, thresholds, fixtures
each traces to the wish or to a prior ask on this route. the human keeps or reverts each:
- .10 `instinct:` prefix on cli error headers, .11 `no transcript to read at that path`: `5.3.verification._.review.i003.b7f3290de88fd75b75.r006._.given.by_peer.ergo-snapshot-visual-blemishes.report.md:43` "all six onto the `✋ ConstraintError: <skill>: <what>` shape"
- .12 `asHookFaultNote` `cause:` plus column-0 `hint:`: `…i006.a2b657dee2e146299e.r011._.given.by_peer.enroll-verif-snapshot-blemishes.md:24` "A column-0 `hint:` would match the ConstraintError frames"
- .13 skepticism `set` fault, and `get` refuses set-only flags: `…i003.b7f3290de88fd75b75.r002._.given.by_peer.ergo-contract-snapshots.report.md:146` "`skepticism.record get` (and the bare default) silently ignores set-only flags"; the given's claim that this change has no ask is not borne out
- .14-24 copy and tree layout (`clears the drift`, `opts itself in`, `presses the daemon at each stop`, `soft nudges: 0`, one `voice:` row, `takes effect:`, `--when hook.onBoot or hook.onStop`, two hint lines, `get-torn` 2 records, `found:` order, `session-absent` text): each follows the daemon that replaces the per-stop child (the wish), or the snapshot-blemishes lanes of i001-i006 (cited per row in F020 and F021)
- .25 `[case4]` hint and .26 `38,085`: F021 blocker.7 reads
- .27 the brain-fault snapshots: F020, the copy rewrites each a prior peer ask
- .28 journey t7/t8 for the daemon, .29 the scene env, .30 `instinct.of.when-retired`: the wish moves the ask into the daemon; F006 retires the soft child
- .31 cache-cause reach 66 → 5 minutes: the prompt cache lapses at 5 minutes; `asInstinctAskCacheCause.test.ts` pins the boundary
- .32 `roleBootClamps` 453 → 483 of 500: the payload grew with the daemon briefs; the budget holds, unchanged
