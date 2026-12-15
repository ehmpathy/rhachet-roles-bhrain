# F11 · the rhachet bump stays out of this pr

## .the fork

the worktree holds dependency churn the wish never named: `rhachet` 1.51.0 → 1.54.1, `rhachet-roles-ehmpathy` 1.42.0 → 1.43.0, `rhachet-artifact-git` moved to devDependencies, a longer `prepare:rhachet` role list, and the lockfile, settings, and dispatch manifest that follow from them. under 1.54.1, `init --hooks` routes role hooks through a dispatch manifest rather than inline settings, and 11 cases of the extant `learn.terms.hook` suite (#777) fail: the settings it reads no longer hold the driver hooks, and a derived peer no longer receives the term hook.

- (a) ship the bump in this pr, and repair `learn.terms.hook` for the dispatcher
- (b) keep the bump out of this pr: commit only the hunks this wish owns (the three `./cli/learn.via.*` exports); the upgrade lands in its own pr
- (c) downgrade the local install to 1.51.0 now, then re-verify here

## .taken

(b).

- the bump carries no load for this wish: rhachet 1.51.0 already supports `onTalk` (the achiever role declares it; `ehmpathy/rhachet` `.behavior/v2026_04_07.fix-hooks-onboot`). every hook this wish adds runs on main's rhachet
- the `learn.terms.hook` break is a behavior change in #777's feature (a derived peer loses the term hook), not a snapshot drift. it is upgrade work, and one deliverable per pr (`rule.require.one-pr-per-worktree`) keeps it out of a lessons promotion
- (c) is refused: this session's hooks already run through 1.54.1's `hooks.dispatch.sh`. a downgrade removes that path, so every PreToolUse hook fails closed — the lockout `hazard.a-build-wipes-role-links-and-fails-every-hook-closed` records — and the repair itself is a tool call the lockout blocks

## .rework

clean. the excluded hunks stay in the worktree, untouched; a later pr takes them whole. no contract in this pr depends on 1.54.1.

## .confidence

80%. why not higher: the local suites ran under 1.54.1, and ci installs main's 1.51.0 lockfile. the suites this wish adds spawn the shims directly and should not care, but `roleBootClamps` renders a real `rhachet roles boot`, and its resnap ran under 1.54.1. ci at 5.3 is the proof; a boot-render drift there is a resnap under 1.51.0, inside this pr.

## .where

`package.json` · `pnpm-lock.yaml` · `.agent/.actors/actor.via.repo=ambient/brain/.claude/*` · `src/contract/cli/learn.terms.hook.integration.test.ts` (fails under 1.54.1 only)

## .verdict

best-guessed, open to the commander.
