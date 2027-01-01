---
from: enroll-impl-behavior-intent/i005/blocker.2
repo: ehmpathy/rhachet-roles-bhrain
task: null
hazardous: no
pointless: no
bothersome: no
---
# what is owed

the re-ask that leaves the host is proven in parts (`genBrainOfTwin.integration.test.ts` boots the twin from the real package; `withLooklessBrainRetry.test.ts` proves `attempt: 2`; the whole-path bench met the bar on PrimaLabs `-1214`), and it is not yet proven as one path, nor shown to a driver.

- an integration scene where attempt 2 of `getOneReviewAnswerOfBrain` asks the twin's `ask`, with the first host's provider and the second's in the record
- the lane stdout shows the kept answer's provider, so a driver can tell that the re-ask left the host
- the retry hint names the lever (`--brain`, or where a guard declares its brain)
- a lane that passes on the 256-token route renders `look: 0 lines, 3 owed` with no note beside it
- a boot of the custom-floor twin (`asSlugOfBrainTwin` now derives it from the asked slug; the package lists only the default floor twins, so a custom one may ride the same brain), shown on stderr with the slug that served
- a lane scene of a re-ask whose nested deadline lapses mid-ask, read through `getOneReviewAnswerOfBrain` and not only the wrapper (the nested deadline and the `ReviewTimeoutError` keep-first are built and unit-proven); and a reserve read from observed data: re-ask only if the time left is at least the first ask's wall time
- a scene of a brain with no twin that answers thoughtless: one ask, the first answer kept, no retry line; and a split-lane thoughtless scene of nine partitions that ask twice
- a count, over the 118 stored PrimaLabs runs, of an answer with no blocker, one or more nitpicks, no look and under 256 tokens; if it is above 0, key both predicates on `blockers.length === 0`
- a stdout snapshot of a re-asked lane, so the `thought:` and `look:` lines are pinned beside the stderr snapshot; the lane's `host does not tell` line says `unmeasured` where the spend is unmeasured or a partition failed
- `bench.review-look.js` moves under the route and imports the shipped judge and keep from `dist`; its hard-coded host and slug leave the clone-wide skills dir
- the guard and the escape as two composed policies are filed above; the boot fault of the twin is already kept by an allowlist at `canMeetAnotherHost`, and a lane scene where the mocked twin is `null` and where it faults to boot is owed
- a lane scene where the twin outlives its own deadline and no new ask is billed (the inner signal now reaches the retries)
- the wall time a re-asked clean lane pays (about 1 to 5 minutes on a thinker twin) is stated in the vision, from the `ms` of the stored runs
- the retry line of a thoughtless re-ask does not open with `💥 MalfunctionError:`, since no fault occurred; the settle line says `kept: first | second`
- a re-score of the 40 clean runs under the shipped counter (dedupe by said part, path words stripped), to show the clean lane stays clean
- one contract test that boots the bare tier and its twin and asserts the twin's promises equal the tier's plus the sort
- the set-aside ask of the twin is priced on the rate card of the brain that served it
- A3: the guard trusts its producer; a custom reviewer may approve blind, and `contract.reviewer-output` is the one place that says so
- the F012 filename says "unmet" where its title says "met": rename it and its inventory line together
- the split-lane recovery line of a lookless partition names the brain lever, and the hint of `ReviewLooklessError` reaches the merged section; a non-English rubric of an alphabet with no spaces counts fewer words per look line (noted, not built)
- A1 (180 of 180 zeros) is true only for a brain that thinks; a non-reasoning brain that reports 0 thought reads as one that did not think, and its re-ask is bound to one ask
- a re-score of the stored runs under the shipped predicates, and a re-run of arm D on the shipped build (counter, keep-first rule, twin slug), stated in the yield; and A2 (the twin meets a thinker) itemized as an assumption with its break response
- the guard and the escape as two composed policies (`withLookGuard`, `withEscapeOfThoughtless`) that share one ask budget; one ask ledger in place of `runaways`, `lookless` and `faultsSwallowed`; one judged answer minted in the guard; the six key lists of the record derived from one totals type
- `look: z.array(z.string()).default([])`, so a host that drops the key reads as no look and not as a provider fault, with a test that `required` still lists `look` on the wire
- one pure `getOneReviewKeepOfAsks` for the keep/replace decision, and one `LOOK_OF_REVIEW` module for the look grammar
- a lane scene of an answer with no `look` key (the old three-key shape), read as no look and not as a brain call fault
- a stderr line of the settle (`kept: first | second`), so a kept first answer does not read as set aside
- the cost of the re-ask is measured once on a real lane of about 200k prompt tokens, not on fixtures; a `price.max` on the twin is the lever
- the invariant (no lane approves on an answer with no look) and the assumption (0 thought means the host did not think; 180 of 180 zeros on PrimaLabs) are itemized

- the lane stdout carries one line for a re-asked lane (`asks: 2, 1 set aside (no look | 0 thought), kept from <provider>`), so a first-look approval is told from a re-asked one
- a scene of the whole-lane `💥 malfunction` that asserts stdout carries no `N blockers` line and the catch rethrows (`review.ts` line 830), so no later catch can turn it into a brain-tallied approval
- one null of `thought` carries three meanings (host reports none, spend unmeasured, a partition failed); the render tells the third apart as `unmeasured`
- the mint of a branded `ReviewAnswerLooked` in `withLooklessBrainRetry`, so `stepReview` cannot tally an unjudged answer at compile time
- one ask budget per lane, since the output-limit retry over the transient retry over the lookless re-ask may bill up to 12 asks, and a runaway on the twin is priced at the first brain's rates
- a cap on the look in the prompt ("group rules that bear alike"), and one measure of a broad lane of about 150 rules
- the contract brief names the partition behavior (a lookless partition counts as one blocker)
- the ledger splits its kinds: an answered ask keeps the answer itself (tokens, cache split, cost, time), and a cut ask keeps evidence plus the rate card; `withLooklessBrainRetry` returns `setAside: { answer, cause }[]`. time is summed already; the cache split of a set-aside first ask still reads 0
- one boundary around the twin's boot and ask, for caller-class faults such as a `ConstraintError` on 401 or 402: a thoughtless lane keeps the first answer; a lookless lane throws `ReviewLooklessError` with the first ask as evidence, and the partition retry never re-runs it as a brain call fault
- inject a memoized `getBrainOfTwin` in place of the module import (the pattern of `ContextReviewBrainSupply.getReviewBrain`), so each lane boots one twin and the scenes use plain fakes with no module mock
- A4: a twin slug that we derived and the package refuses prints one stderr line, and `genBrainOfTwin` tests the class with `isErrorOfBadRequest`; the integration test of `genBrainOfTwin` is its enforcement
- extract `getOneReviewReaskResidualMs` (the `0.95` share, a floor of 1 ms, negative time left) with its own unit cases, and link abort signals by `AbortSignal.any` once the engines field allows node 20.3
- A3's peer: `schemaOfBrainTally` writes `evidence` after the counts, the same field-order defect for a bare host; it is the tally's lane, so it is itemized and not built here
- a committed fixture of the stored answers (the bare 17 to 35 token answers, the dots answers, the 20 clean first answers, the twin's kept answers) as a data-driven test of both predicates, so the bar reads from the repo and not from `.temp/probe.look`

where: `src/domain.operations/review/getOneReviewAnswerOfBrain.ts`, `genReviewOutputStdout`, `asSlugOfBrainTwin.ts`.

why not here: the bar of the issue is met and the guard is proven by scene; each item above adds to what a driver sees or to the proof of a path already shown in parts, and each ripples snapshots of the lane stdout that this change otherwise leaves alone.

the shape of the repair: one scene with a fake brain of the tier slug whose twin is booted by the real package; a `provider:` line in the lane stdout; a hint that names `--brain`; derive the twin slug from the parts of the asked slug.
