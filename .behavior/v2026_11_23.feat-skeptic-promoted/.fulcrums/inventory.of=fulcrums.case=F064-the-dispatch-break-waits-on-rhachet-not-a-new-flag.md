# fulcrum F064 · the-dispatch-break-waits-on-rhachet-not-a-new-flag

- **fork**: rhachet 1.54 reads args past `--`, so `rhx review.by --repo bhrain --role reviewer -- --role ghost` looks up `review.by` under role `ghost` (ehmpathy/rhachet#848, open). two ways out:
  - A. wait on rhachet: the dispatch suite holds red until #848 ships, then bump and rerun
  - B. step around it here: give `review.by` its own flag for the target role (e.g. `--target-role`), and move the wrapper and the dispatch suite onto it
- **taken**: A
- **why**:
  - read: `blackbox/review.by.dispatch.acceptance` (2026-11-28, `--env prep`): 5 passed, 19 failed, each `no skill "review.by" found with --repo bhrain --role ghost`
  - read: `gh issue view 848 --repo ehmpathy/rhachet` → OPEN; 1.54.2 and 1.54.3 merged after it, neither carries the fix
  - follows: B changes the `review.by` contract that every role's wrapper calls (`rule.require.review-by-wrapper-pattern`), to quiet a parse defect whose cause stands upstream: that is the workaround `rule.forbid.workarounds` names. the defect's own suite would then stop to test the `-- --role` path it exists to guard
  - rivals: B, proposed by an architect peer (clone `@:4a2860f2`, 2026-11-28), closes the red here with no release; it costs a contract change across consumer wrappers and leaves the upstream defect unclamped in this repo
- **rework**: dirty — B, once taken, ripples into every wrapper that forwards `--role` past `--`
- **confidence**: 75% — low because the peer weighed B as a clean step, and a human may rank the red suite above the contract ripple
- **where**: `blackbox/review.by.dispatch.acceptance.test.ts`; the review.by wrapper pattern
- **verdict**: hold, ruled by the foreman 2026-11-28 (seed S036): `review.by.dispatch` stays red, named on rhachet#848; no new flag across the roles; the #848 cure is owned in rhachet
