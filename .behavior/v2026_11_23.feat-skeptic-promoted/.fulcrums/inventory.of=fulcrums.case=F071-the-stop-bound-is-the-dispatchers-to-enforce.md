# fulcrum F071 · the-stop-bound-is-the-dispatchers-to-enforce

- **fork**: before F063 A, the peer-stop cases ran the term hook under the hook's own 5-second bound. under A they run it through rhachet's dispatcher with a 60-second harness bound, and the 5s value is asserted on the synced manifest rule. a peer in 5.3 i005 (enroll-verif-test-intent, blocker.5) asked that the 5s bound be asserted live. either add a test that drives a slow rule and watches the dispatcher kill it, or rest on the manifest assert plus the dispatcher's own contract
- **taken**: rest on the manifest assert plus the dispatcher's contract
- **why**:
  - read: `learn.terms.hook.integration.test.ts:441` asserts the synced rule carries `timeoutSeconds: 5`
  - read: `node_modules/rhachet/bin/hooks.dispatch.sh:29-30` states the contract: a rule past its timeout is sent TERM, then KILL after a 2s grace, and counts as a crash (exit 124); the watchdog at `:345-352` sends TERM when a rule's timeout is at or below the elapsed time
  - follows: the 5s bound is a property of rhachet's dispatcher, given the declared value; a test here that drives a slow rule would test rhachet, whose own suite owns that clamp
  - rivals: a slow-rule fixture here (rejected for this round: it re-tests a dependency's contract and adds a 5s+ wait to the suite)
- **rework**: clean. one added case with a fixture rule that sleeps
- **confidence**: 80%. why low: the claim that rhachet's own suite clamps the watchdog is read from its header, not from its test files
- **where**: `src/contract/cli/learn.terms.hook.integration.test.ts`, `src/domain.roles/learner/getLearnerRole.ts`
- **verdict**: open
