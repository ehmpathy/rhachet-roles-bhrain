# fulcrum F065 · the-term-hook-opt-in-is-per-clone-not-per-repo

- **fork**: under F063 option A, the opt-in for the learner's term hook is the state file `.meter/learn.terms.hook.json`. before A, `learn.terms.hook set on` wrote an entry into `.claude/settings.of.repo.json`. either keep the opt-in in the gitignored `.meter/` dir, so each clone opts in alone, or move it to a committed file, so one `set on` turns the hook on for every clone of the repo
- **taken**: keep the opt-in in `.meter/`, per clone
- **why**:
  - read: `git check-ignore -v .meter/learn.terms.hook.json` names `.meter/.gitignore:1:*`, so the state never leaves the clone; `.meter/instinct.of.json` is ignored the same way (F045)
  - follows: one home and one reach for both opt-in hooks. `instinct.of` was per clone from its first line (F045), so the learner now matches its peer
  - follows: the term hook holds a stop until the glossary is tended. a hold one clone chose should not reach a peer that did not choose it, and a per-clone opt-in keeps that choice with the seat that made it
  - follows: the legacy settings entry is still read as drift, and any `set` or `del` removes it (journey case9), so no clone keeps a half-migrated state
  - follows: since a legacy entry is drift under every verb, a toggle-only `set off` over a legacy entry also earns the `also removed` leaf; before A the toggle wrote that entry and named no removal. the leaf states what changed on disk, so it is owed (integration case5 `[t3]`, three legacy copies)
  - rivals: a committed state file, e.g. `.agent/learn.terms.hook.json` (rejected for this round: it brings back the reach-every-peer shape F063 closed, and it is a new committed contract with no ask behind it)
- **rework**: clean — the state path is one constant (`TERMS_HOOK_STATE_PATH_SHOWN` in `getOneTermsHookState.ts`) plus the guard line in `learn.domain.terms.sh`; a move to a committed path changes those two lines and the snapshots
- **confidence**: 75%. the reason for low: a repo that turned the hook on before A turns it off silently in every clone but the one that runs `set on` again. no ask on record says whether the opt-in was meant per repo
- **where**: `src/domain.operations/learn/termsHook/getOneTermsHookState.ts`, `src/domain.roles/learner/skills/learn.domain.terms.sh`, `blackbox/learner.terms.hook.journey.acceptance.test.ts` case9
- **verdict**: open
