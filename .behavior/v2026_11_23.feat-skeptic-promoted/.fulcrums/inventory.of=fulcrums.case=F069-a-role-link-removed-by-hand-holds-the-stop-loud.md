# fulcrum F069 · a-role-link-removed-by-hand-holds-the-stop-loud

- **fork**: a peer reviewer (5.3 i005, enroll-verif-test-intent, blocker.3) asked that a repo whose learner link is removed by hand, with no re-sync, still stop at exit 0. the case now runs (journey `[case10]`) and the stop is held: exit 2, `✋ ConstraintError: no skill "learn.domain.terms" found in any linked role`. either guard each declared hook command in shell, so a stale rule exits 0, or keep the plain command and let the stale window hold loud until a re-sync or a re-link
- **taken**: keep the plain command; the stale window holds loud, with the fix named. reseed rhachet to skip a rule whose author role is no longer linked
- **why**:
  - read: `node_modules/rhachet/dist/domain.operations/brains/dispatch/getOneHookDispatchRuleOfBrainHook.js` classifies a command as `rhx-skill` only when it matches `PLAIN_WORDS` (`/^[A-Za-z0-9_\-./:@=+, ]+$/`); a `[ ! -e … ] ||` guard holds `[`, `!`, `|`, so the rule turns `foreign` and runs through `/bin/sh -c`
  - read: `node_modules/rhachet/bin/rhx` hands every skill to rhachet's node `run`, so a `foreign` rule boots node at every stop of every seat that holds the role, on or off. F063 ruled A on the bound that the off path costs a shell test, never node
  - read: `node_modules/rhachet/bin/hooks.dispatch.sh:259-264`: "a rule file that vanished since the sync runs as declared". rhachet fails closed on a vanished rule on purpose, so a PreToolUse guard is never skipped; the hold is that design, not a defect of the role
  - read: journey `[case10]`: the hold names the skill and rhachet's tip (`did you npx rhachet roles link …`); a re-link, or `rhx init --hooks`, clears it
  - follows: the window opens only on a hand removal of a role dir; rhachet's own unlink (`rhx init --roles -learner`) re-syncs and drops the rule (journey `[case2]`)
  - rivals: a shell guard per command (rejected: a node boot per stop on every seat, the cost F063 closed); a guard inside the skill's shell (impossible: the skill is the file that vanished); a fix in rhachet's dispatcher that skips a rule whose author role dir is absent (taken, as a reseed: the dispatcher already holds the author column)
- **rework**: clean. a guard prefix is one string per role declaration, plus the tests that pin the command
- **confidence**: 75%. why low: the pre-A settings command carried the guard, so a hand removal went from silent to held; a human who prefers silence there pays a node boot per stop for it
- **where**: `src/domain.roles/learner/getLearnerRole.ts`, `src/domain.roles/skeptic/getSkepticRole.ts`, `blackbox/learner.terms.hook.journey.acceptance.test.ts` `[case10]`
- **verdict**: open
