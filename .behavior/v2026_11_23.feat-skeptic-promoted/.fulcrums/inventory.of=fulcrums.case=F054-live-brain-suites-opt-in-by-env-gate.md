# fulcrum F054 · live-brain-suites-opt-in-by-env-gate

- **fork**: the four live haiku suites (`stepInstinct.integration [case5]`, `stepInstinct.eval [case2]`, `instinctFlagRateReplay`, `anthropicHaikuViaAmbientOauth`) skip unless `BHRAIN_TEST_LIVE_BRAIN_INSTINCT=1`. the mechanic's test `rule.require.failfast` forbids a skip on an absent resource. peer review i001 r2 nitpick.4 named it. so either the gate fails loud, or the skip stands as a declared opt-in
- **taken**: the skip stands. each gate carries a `.what`/`.why` header that names the cost and the command to opt in
- **why**:
  - the resource is not absent: it is a paid brain call, held off by choice. the failfast rule targets a test that cannot run and passes in silence; this one can run, and is told not to
  - the repo already settled the pattern for paid brains: `BHRAIN_TEST_LIVE_BRAIN_TALLY` (`genReviewBrainSupply.integration.test.ts:39`), `BHRAIN_TEST_LIVE_BRAIN_SONNET` (`stepReview.caseBrain.claude-sonnet.integration.test.ts:79`), `BHRAIN_TEST_LIVE_BRAIN_CACHE` (`stepReview.casePromptCache.integration.test.ts:242`)
  - the default run still covers each path short of the brain: `stepInstinct.integration [case1]`–`[case4]`, the eval baselines, the journey
  - rivals: fail loud when unset (rejected: every default run would red on cost alone, and ci would need a paid key for a measurement, not a contract); run live by default (rejected: the wish asks these be opted into)
- **rework**: clean — four `const givenIfLive` lines
- **confidence**: 80%. the reason for low: a reviewer who reads the failfast rule alone may still see a skip; the carve-out lives in each header and here, not in the rule
- **where**: the four suites named above
- **verdict**: open
