# F24 — the tree syncs onto origin/main before the registration clamp is judged

## .the fork
- sync the uncommitted tree onto origin/main now, via `rhx git.branch.rebase begin --mode apply --unstaged ignore`
- or answer the red registration clamp (5.3 r3.b1) as an env defect, and leave the sync for the commit step

## .taken, why
sync now. three facts, each read live:
- origin/main pins rhachet 1.54.1 and commits the dispatch layout. its settings hold
  `bash ./node_modules/rhachet/bin/hooks.dispatch.sh .claude/hooks.dispatch.manifest <Event>`,
  and it tracks `hooks.dispatch.manifest`
- main's `getLearnerRoleHookRegistration.integration.test.ts` already reads the manifest
  (`getAllRepoHookSites`). this branch's copy predates that, so it reads settings alone
- a local run fails both registration cases. one of them is `onTool` (memory.guard), which
  predates this branch. so the cause is drift from main, not the new hooks

so the clamp is red because the tree is two commits behind (`644ed08c` #856, `dc2dcf9e`
v0.45.0). an answer that blames the env would be a workaround; the cure is to sync.

this also retires F11's premise. main is no longer on 1.51.0, so the 1.54.1 pin is main's own.

## .rework
clean. `rhx git.branch.rebase abort` restores the pre-rebase state. the tracked diff is also kept
at `.temp/backup.pre-sync.tracked.patch`, and the local manifest at
`.temp/backup.pre-sync.hooks.dispatch.manifest`.

## .confidence — 80%
why not higher: #856 edits the learner role this tree edits, so the put-back may conflict in
`getLearnerRole.ts`, `boot.yml`, `readme.md`, `package.json`, `pnpm-lock.yaml`, and the term
catalog. each conflict is settled by hand, and each one risks a bad merge until the suites re-run.

## .where
- the whole tree; the clamp at `src/domain.roles/learner/getLearnerRoleHookRegistration.integration.test.ts`
- `.agent/.actors/actor.via.repo=ambient/brain/.claude/hooks.dispatch.manifest`

## .verdict
open.
