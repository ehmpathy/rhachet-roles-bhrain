# F019 · the 5.3 i004 points that hold as built

- **the fork:** each point below asks for a change. (a) dispute it, with the read that shows the
  shape holds · (b) concede it, which owes a change the read argues against
- **taken:** (a), for each point below

## the points, each with its read

### r11 snapshot-blemishes › nitpick.1 — t70 pins rhachet's debug dump as `$DISPATCH_INPUT` / `$DISPATCH_ARGS`
- read: the bytes are rhachet's `no skill … found` dispatch refusal, which this repo does not render;
  `blackbox/.test/asDispatcherMetadataMasked.ts` masks them so no raw json is pinned, and no line is
  carved out (the i002 settlement between r002 learner blocker.2 and r006 skeptic blocker.1)
- read: the reviewer marks the point upstream-owned and accepted

### r11 snapshot-blemishes › nitpick.3 — t8's delivered verdict carries a `blocked by constraints` banner and a glued dispatcher footer
- read: both lines are printed by rhachet's `hooks.dispatch.sh` around the hook (the banner on exit 2,
  the footer after exit). a held stop exits 2 by design, so the banner is the true frame a seat sees
- follows: a gap or a strip added in the test would snap bytes no session meets (as F017 › r006 nitpick.5)

### r11 snapshot-blemishes › nitpick.5 — refusal metadata as raw json arrays and camelCase keys
- read: `asConstraintErrorHeader.ts` renders every refusal's details as single-line json, repo-wide,
  so each value reads exact; the keys are the error's metadata fields, not flags. a change rewrites
  every refusal snapshot across four roles (as F017 › r006 nitpick.2)

### r11 snapshot-blemishes › nitpick.7 — the populated `get` tree mixes two timestamp forms and two number styles
- read: `asInstinctDaemonGetTree.ts:80` prints each log tail line verbatim, as the daemon wrote it to
  `daemon.log`; the owner `beat` is the record's iso stamp. the tail is a window onto the file, so a
  reformat there would show the operator bytes the file does not hold
- follows: the tree's own fields are one style; only the verbatim tail differs, by design

### r12 test-intent › blocker.6 — `instinct.output-writable` dropped `> /dev/null`, so `rules: 3` no longer proves the file alone
- read: the row is `… --mode plan --output out/instinct.plan.md && echo && echo 'the file at out/instinct.plan.md, as written:' && echo && cat out/instinct.plan.md`, with `"code":0`
  (`blackbox/.test/assets/skeptic-cli-surfaces/case=_.input.given.jsonl:51`)
- follows: `cat` of an absent file exits 1, so the chain exits nonzero and `code: 0` goes red: the
  exit code proves the file was written, and the snapshot pins its body after the caption
- read: the stdout was kept on purpose, for 5.3 i003 r006 blocker.2 (`t50 lacks the banner`): a
  `> /dev/null` would cut rhachet's banner the reviewer asked to see. the strongest form of the point
  (that `rules: 3` alone is ambiguous) is granted, and the exit code is the proof, not that line

### r12 test-intent › blocker.8 — the no-op `set off` title moved from "takes no lock" to "takes the state hold"
- read: `src/contract/cli/learn.terms.hook.integration.test.ts:746` `expect(out.rhachetLocksDirFound).toEqual(false);`
  keeps the old claim whole; `:745` `expect(out.stateHoldDirFound).toEqual(true);` adds one
- follows: no assertion was loosened; the test is strictly stronger, and the title names both now

### r12 test-intent › blocker.9 — expected values rewritten for `src` changes outside the wish
- read: each rewrite answers a prior peer point on this stone or 5.1, so a revert re-opens it:
  - the skill prefix on refusal headers: 5.3 i003 r006 blocker.1 (`six refusal headers lack <skill>:`),
    `asCliFaultOfError.ts:51`; `no transcript to read at that path` is that same repair (`stepInstinct.ts:192`)
  - `clears the drift` and `opts itself in`: 5.3 i002 r006 nitpick.4 and nitpick.3
  - the brain-fault copy: 5.3 i001 r006 and 5.3 i002 r006 nitpick.7 (`getOneInstinctBrainStackFault.ts:40`)
  - `presses the daemon at each stop`: 5.1 i006 r010, the copy that predated the daemon
  - the skepticism get fault: 5.3 i003 r002 nitpick.6 (`asSkepticismRecordCallFromArgv.ts:124`)
  - the boot payload 460 → 483 of 500: 5.3 i003 r002 nitpick.7, which named `instinct._.daemon` in the readme; the clamp still holds under budget
  - `38,085` and `check the --session prefix`: 5.3 i001 r006 and 5.1 i003 r009
  - `records: 2`, the `found:` order, and the `[tN]` renumber follow new surfaces rows, each its own case
- follows: none of these is a value moved to pass a test; each test moved with a render a reviewer
  asked for, and each has its own assertion of the new copy

### r12 test-intent › blocker.10 — the retired soft-child cases change behavior; confirm intent
- read: F006 settled it: the hooks press the daemon, so no stop spawns the soft child; the hand run
  asks soft and hard in one pour, and `hook.onStop.say`, `--then`, and the ops only the child called
  were deleted (`5.1.execution.from_vision.yield.md` t18)
- read: the retired argv still has exact cases: `asInstinctOfCallFromArgv.test.ts` `the retired
  soft-child when halts, with the two it takes` and `the retired --then flag halts as unrecognized`
- follows: the change is the intent, recorded in F006 with its rework; the verdict there is the human's

### r10 snapshot-coverage › nitpick.1 — the journey's live operator reads (populated `get`, `set --as alive` with a seat, `del`) are not snapped
- read: each populated render is snapped from a fixed status at unit grain:
  `asInstinctDaemonGetTree.test.ts.snap` case2 (a live and a stale owner, two seats, an open breaker), case3;
  `asInstinctDaemonSetAliveTree.test.ts.snap` case1-case7 (every findsert outcome, breakers closed, a clone);
  `asInstinctDaemonDelTree.test.ts.snap` case1 (the removal list)
- read: each verb's cli frame is snapped at `skeptic.cli.surfaces` t73-t86
- follows: the journey's live bytes are pids, session uuids, and stamps; once masked they reduce to
  the shape the unit snaps already pin, so a journey snap would add a second copy of one claim and a
  flake surface (live pids, beat order), not a new variant

### r10 snapshot-coverage › nitpick.3 — no journey runs a real `rhx clone say`, nor the breaker path
- read: the breaker path is now snapped at the cli grain: surfaces t111 (a clone enable leaves it open)
  and t112 (a human enable closes it); `asInstinctDaemonSetAliveTree` case6, case7 pin the `set --as alive` half
- read: the say is an injected boundary (`setInstinctDaemonOutboxSaid.ts:23` `export type InstinctDaemonSay`),
  and each outcome it can return (`said`, `unreached`, `fault`, `capped`, `no-clone`) is proven in
  `setInstinctDaemonOutboxSaid.integration.test.ts`; the real log lines it yields are snapped in
  `runInstinctDaemon.integration.test.ts` case4
- follows: a real `rhx clone say` at acceptance speaks into a live clone session; the acceptance env has
  none to reach, by design (`RHACHET_CLONE_SERIAL` stripped), so the remainder is a live-seat check, not a snap

- **rework:** clean — each is a render or a test frame; a human who rules the other way gets a one-file change per point
- **confidence:** 85%; the weakest is nitpick.7, where a reformat of the beat stamp alone would also serve
- **where:** stone `5.3.verification`, round i004
- **verdict:** awaited
