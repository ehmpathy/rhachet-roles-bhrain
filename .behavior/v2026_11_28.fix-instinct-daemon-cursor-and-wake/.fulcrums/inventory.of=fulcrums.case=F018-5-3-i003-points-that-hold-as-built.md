# F018 · the 5.3 i003 points that hold as built

- **the fork:** each point below asks for a change. (a) dispute it, with the read that shows the
  shape holds · (b) concede it, which owes a change the read argues against
- **taken:** (a), for each point below

## the points, each with its read

### r1 repo-rules › briefs › nitpick.4 — the moved skill tests and snapshots would boot
- read: `.agent/repo=.this/role=any/boot.yml` `always.skills.not` already names both globs the
  reviewer asks for, beside the helper glob:
  `- skills/*.test.ts` · `- skills/__snapshots__/**` · `- skills/.test/**`.
  `skills/*.test.ts` matches each `$skill.integration.test.ts`, since `*` spans the dots
- read: the emitted boot, `npx rhachet roles boot --repo .this --role any`, piped to
  `rhx grepsafe --pattern '(integration\.test|__snapshots__|skills/\.test)'`, holds one line, a
  prose cite inside `rule.require.stdout-is-treestruct`; its `<skills.ref>` block lists the
  skills alone (e.g. `sedreplace.batch.sh`, `review.concerns.list.js`), no test, no snap
- read: `rhx cost --repo .this --role any` totals 24,000 of 24,000; twelve test paths and twelve
  snap paths, had they booted, would have pushed it past the cap and refused
- follows: the exclusion the rule asks for is in place, and the payload proves it; the i002
  taken cited only the helper glob, which is why the point read as uncovered

- **rework:** clean — a boot.yml line; a human who rules otherwise gets a one-line change
- **confidence:** 95% — the payload read settles it
- **where:** stone `5.3.verification`, round i003
- **verdict:** awaited

### r1 repo-rules › skeptic › nitpick.1 — the learner Stop hold has no measured flag rate
- read: `rule.forbid.checks-that-cry-wolf` bars a check that grades the words of a reply, and
  clears one that fires only on a recorded fact: "a flag that fires only when a recorded fact
  contradicts a claim cannot be wrong about the contradiction"
- read: the hold grades no reply text. `src/domain.operations/learn/isSweepStale.ts:9-29` reads
  two disk facts, the distillation sentinel's presence and its mtime against a 1-hour bar
  (`SWEEP_STALENESS_THRESHOLD_MS = 60 * 60 * 1000`); a flag says "the distill is older than an
  hour", which is true whenever it fires. a false-flag rate is undefined for it
- read: it is opt-in per clone: `src/domain.roles/learner/skills/learn.domain.terms.sh:30` exits 0
  before node when `.meter/learn.terms.hook.json` is absent, so no clone pays it by default
- read: the re-declaration is the human's verdict A of F063
  (`.behavior/v2026_11_23.feat-skeptic-promoted/.fulcrums/inventory.of=fulcrums.case=F063-a-toggled-hook-reaches-no-peer-under-rhachet-1-54.md`)
- follows: the rule's remedy is owed by a check that reads words; this one reads a recorded fact

- **rework:** clean — the hold could become a notice (exit 0 with a line); a human verdict
  against F063 A is a one-line change in the skill
- **confidence:** 90% — the rule text and the two reads settle it; the verdict is the human's
- **where:** stone `5.3.verification`, round i003
- **verdict:** awaited

### r4 ergo-acceptance-journey-coverage › skeptic › nitpick.3 — the bound-route record dir is never snapped at acceptance
- read: the dir choice is one pure transformer, `asSkepticismDir`, and
  `src/domain.operations/skepticism/asSkepticismDir.test.ts:3-14` proves both branches (a bound
  route → `/repo/.behavior/v1.x/.skepticism`, none → `/repo/.skepticism`)
- read: the acceptance frames of `skepticism.record set` differ between the two only in the
  `dir:` leaf, which echoes that transformer's output; a bound route at acceptance needs a route
  bind in the fixture repo, a fixture shape no other surfaces row carries
- follows: the branch is proven at the grain where it is decided; the acceptance frame would pin
  one echoed path

- **rework:** clean — one surfaces row with a route bind; a human who wants it gets one row
- **confidence:** 80% — the cost is a fixture shape, not a design
- **where:** stone `5.3.verification`, round i003
- **verdict:** awaited
