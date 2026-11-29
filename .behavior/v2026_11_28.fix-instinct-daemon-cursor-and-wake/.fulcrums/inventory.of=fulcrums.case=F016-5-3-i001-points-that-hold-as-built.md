# F016 · the 5.3 i001 points that hold as built

- **the fork:** each point below asks for a change. (a) dispute it, with the read that shows the
  shape holds · (b) concede it, which owes a change the read argues against
- **taken:** (a), for each point below

## the points, each with its read

### r9 test-scope-purity › instinct › nitpick.1 — the `createReadStream` spy in an integration test
- read: `stepInstinctDaemonTick.integration.test.ts` `runTickWithReads` calls `jest.spyOn` and
  never `mockImplementation`; the real read runs, and `spy.mockRestore()` sits in a `finally`
- read: `rule.forbid.integration.mocks` forbids a mock because it "verifies only the mock" and
  "drifts from real behavior". a call-through spy fakes no behavior: every byte comes off the disk
- follows: the reviewer's cure computes where the read SHOULD start. the claim under test is where
  the tick DID start, and that leaves no trace but the read itself. the cure would assert the
  expectation against itself, and a regression back to byte 0 would pass

### r8 test-intent › learner › nitpick.1 — the quiet stop's stdout check went from `''` to a negative
- read: the learner journey now enrolls the skeptic, whose Stop hook prints its run banner, so an
  exact `''` cannot hold. the then still asserts `stderr === ''` and `code === 0`
- read: the snapshot `stop - learner unlinked, skeptic banner alone on stdout` pins the whole
  `{ stdout, stderr }` frame, so any stray write fails the suite whole

### r8 test-intent › brain › nitpick.2 — the allowlist entry for `getOneBrainsAnthropicModuleOrNull`
- read: `getOneBrainsAnthropicModuleOrNull.ts:1` is `import type` (erased at build); `:14-24` wraps
  the one `require` in a try, and only `MODULE_NOT_FOUND` that names this module reads as absent
- follows: a consumer without the package gets null and a named fault, never a crash at load. the
  allowlist names a guarded load, which is the exception the clamp exists to permit

### r8 test-intent › learner › nitpick.3 — the settings-write assertions were rewritten
- read: `.behavior/v2026_11_23.feat-skeptic-promoted/.fulcrums/…F063…md` verdict A: the role
  declares the Stop hook, and `set` and `del` write only the toggle state. the old settings-write
  contract was retired on purpose, with an architect peer's opinion behind it
- read: case19 (added this round) pins the legacy cleanup with `set on` over an enabled state, and
  `del` over a legacy entry, each snapped

### r1 repo-rules › instinct › nitpick.1, and r1 › brain › nitpick.1 — a same-repo probe injected via context
- read: `bootFault` checks whether `rhx` is on PATH; `homeFound` checks whether the worktree of the
  file in execution still exists; `getBrains` loads an installed package. no test can drive any of
  the three for real: it cannot take `rhx` off a live PATH, delete the tree it runs from, or
  uninstall a package mid-suite. a second agent confirmed the last of these this round (the loader
  hardcodes its `require`)
- follows: each seat injects exactly what the host owns and the test cannot reach. the default is
  the real probe, so prod composition is unchanged

### r6 snapshot-blemishes › skeptic › nitpick.1 — a `│` line under an empty group
- read: `rule.require.stdout-is-treestruct` and `rule.forbid.treestruct-indented-text-as-children`:
  "a `│` spacer sets one section of peers apart from the next". the `get` tree's owners, sessions,
  breakers, and log tail are peer sections; the spacer parts each from the next, empty or not
- follows: a section header with a count of 0 reads as a leaf already; to drop the spacer only
  when a group is empty would make the gap between two peers depend on the content of one

### r1 repo-rules › skeptic › nitpick.1 — `skepticism.record` reads `process.cwd()`
- read: `rule.forbid.cwd-outside-gitroot`: rhachet resolves `.agent/` from the cwd, so `rhx` finds
  no skill from a subdir. every `rhx skepticism.record` call runs at a gitroot, and there
  `process.cwd()` is the gitroot

### r4 acceptance-journey › instinct › blocker.1 — the live brain gate is opt-in
- read: `anthropicHaikuViaAmbientOauth.integration.test.ts:19`: the instinct runs on the ambient
  claude code login, never a keyrack key. ci holds no such login (`.github/workflows` names none),
  so a default run cannot make the call, and a loud fail there would turn every push red for a
  credential the design forbids it to hold
- read: the gate is a paved door, `rhx test.instinct.live`. it ran on this host on 2026-11-29:
  `stepInstinct.integration` 21 passed, 0 skipped, case5 live
- repaired this round: case5 now snaps the live cli render with only the model's words masked
- read: `stepInstinctsOfRole.integration.test.ts` replays a recorded response to test the
  orchestration (the pour, the trail, the merge); the real call is case5 here, and
  `anthropicHaikuViaAmbientOauth` for the repl itself

### r4 acceptance-journey › skeptic-route › blocker.3 (lane blocker.3) — live-verdict journeys carved out of acceptance
- read: the carve-out is argued in the prior route's F054 and its `5.1.execution` yield: a live
  verdict needs the ambient claude code login ci does not hold, and a brain per acceptance run per
  push is a spend the gate does not owe
- repaired this round: `stepInstinct.integration` case5 now asks the brain live and snaps the
  render with only the model's words masked, so the live shape is pinned where a live call can run

### r2 contract-snapshots › blocker.1, nitpick.1, blocker.6 — coverage asked for that is already snapped
- read: `blackbox/skeptic.cli.surfaces.acceptance.test.ts` with its `case=_.input.given.jsonl` rows
  snaps `instinct._.cost` help and each refusal (rows 25-31, 53, 56, 68), `rhx instinct` help and
  every parse refusal (`instinct.help`, `help-short`, `stray-word`, `flag-unknown`, `mode-unknown`,
  `filter-unknown`, `no-rules-flag`), and `reflect.on.transcripts` through `npx rhx` (rows 41-45,
  58, 100-102: help, `-h`, refusals, tree, empty)
- follows: each asked-for snapshot exists at the cli grain; naught is owed

### r3 external-contracts › nitpick.2 (brain) — request shape proven against a fake client
- read: `anthropicHaikuIsTheCachedInstinctBrain.integration.test.ts` `.note` names its job: what the
  atom sends. the live peer `anthropicHaikuViaAmbientOauth.integration.test.ts` asserts
  `cache.get > 0` against the real service, so the cache marker is proven where it pays

### r3 external-contracts › nitpick.4 (skeptic-route) — credential-gated live tests left unrun
- read: `5.3.verification.yield.md` names the sonnet, prompt-cache, and s3 gates as main's, untouched
  by this route and never claimed. the one external contract this route adds, the instinct brain,
  ran live (21 passed, 0 skipped)

### r3 external-contracts › blocker.1 (instinct) and blocker.2 (brain) — no landed `rhx clone say`
- read: the real case5 of `sayToClone.integration.test.ts` ran live on 2026-11-29, through
  `rhx test.clone.say.live --addr @:15f1376c --after 90`, into this host's only LIVE clone
  (`rhx clone list`: every other clone DEAD; the repo declares no `.agent/actors.yml`, so
  `rhx clone make` has no actor to spawn)
- read: the first run hit a seat mid-turn, which rhachet rightly withholds. the second held the
  driver stop hook quiet (`--as inflight`) so the seat was idle: the debug log entry of
  2026-11-29 shows the turn done and an empty `❯` row, and reads
  `probe=capable focus=unrecognized input=clear` → `verdict withheld, reason focus-unrecognized`
- follows: the say reaches the real binary and the real seat; what refuses it is rhachet's screen
  classifier, on a seat in auto mode with a tasks panel. that is rhachet's defect, caught as
  `.dream/v2026_11_29.reseed.rhachet-clone-say-withholds-on-an-idle-seat.md`
- read: the wish names the fallback for this exact case: wake via `rhx clone say`, and onStop if
  the say was never successful. a withheld say leaves the verdict in the outbox; journey `[t8]`
  proves the held stop delivers it, through rhachet dispatch
- the call a human may rule otherwise on: whether passage waits on the upstream classifier fix,
  or the onStop fallback carries the wake until it lands

- **rework:** clean — each is a test or a comment; a human who rules the other way gets a one-file change per point
- **confidence:** 85% for the test-shape points; 70% for r3, where a human may prefer passage wait on the upstream fix — the weakest is r1's DI nitpicks, where a seam in `options` would also serve; the read shows no harm in `context`
- **where:** stone `5.3.verification`, round i001
- **verdict:** awaited
