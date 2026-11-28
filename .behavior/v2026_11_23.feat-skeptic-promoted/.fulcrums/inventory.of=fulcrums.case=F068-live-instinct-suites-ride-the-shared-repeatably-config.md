# fulcrum F068 · live-instinct-suites-ride-the-shared-repeatably-config

- **fork**: a peer reviewer (5.3 i004, enroll-verif-test-intent, blocker.2) found the two live haiku suites (`instinctFlagRateReplay`, `anthropicHaikuViaAmbientOauth`) moved from a plain `when` to `when.repeatably(REPEATABLY_CONFIG)`, which passes on 1 of 3 attempts. either keep the shared repeatably config, or hold these two suites to a single attempt
- **taken**: keep `when.repeatably(REPEATABLY_CONFIG)`
- **why**:
  - read: `.agent/repo=.this/role=any/briefs/rule.require.repeatable-for-llm-tests.md` requires `when.repeatably` on every test that calls a live brain; a plain `when` over a live brain is that rule's blocker
  - read: `git show origin/main:src/.test/infra/repeatably.ts` holds `{ attempts: 3, criteria: 'SOME' }`, and ~40 live suites on main import it (review, reflect, thinker, tally). the two instinct suites took the repo's shared config, not a new looser one
  - follows: a retry over a transient host fault is not a looser bar on the behavior. each attempt still asserts every expect whole; a wrong verdict on all three attempts still fails. what `SOME` forgives is a slow or faulty host, as the config's own `.why` states
  - rivals: a single attempt (rejected: it breaks the repo rule, and a live host's transient fault reds the run with no defect in the code) · a per-suite `EVERY` (rejected: it forks the shared config for two suites, and the rule's local `EVERY` is a peer disagreement with main's config to settle there, not here)
- **rework**: clean. a swap to a plain `when` in two files
- **confidence**: 80%. why not higher: the rule's own pattern shows `CI ? 'SOME' : 'EVERY'`, while main's shared config is `SOME` everywhere; the two disagree, and this choice follows the config
- **where**: `src/infra/brain/instinctFlagRateReplay.integration.test.ts`, `src/infra/brain/anthropicHaikuViaAmbientOauth.integration.test.ts`
- **verdict**: open
