# S43 — keep rhachet 1.54 and fix forward

## .said

> Keep 1.54, fix forward

(the answer to: the rhachet 1.54.1 bump on #765 breaks how review.by passes the args after `--`,
and the learner's hook sync; revert the bump, keep it and fix forward, or split it out?)

## .settled

- the rhachet 1.54.1 and rhachet-roles-ehmpathy 1.43.0 bump stays on #765
- the suites adapt to the dispatch layout (`hooks.dispatch.manifest`) and the new init output
- the review.by break on args after `--` is rhachet's defect, caught for rhachet; that suite stays
  red until rhachet ships a fix

## .landed

- `getAllRepoClaudeHookSites` (shared reader of settings + manifest) · resnapped init snapshots ·
  learn.terms.hook suite · rhachet reseed dream
