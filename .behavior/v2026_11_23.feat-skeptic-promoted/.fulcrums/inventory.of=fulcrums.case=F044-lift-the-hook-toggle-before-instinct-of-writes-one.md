# fulcrum F044 · lift-the-hook-toggle-before-instinct-of-writes-one

- **fork**: `instinct.of set --as enabled` must add one onStop entry to the claude settings, and `del` must remove it (vision `:413-415`). either copy the `learn.terms.hook` machinery into `instinct/`, or lift it to one shared module that both toggles call with their own declared entry
- **taken**: lift. the shared module takes the declared entry (`event`, `matcher`, `author`, `command`, `fragment`, `timeout`) as input; `learn.terms.hook` passes `TERMS_HOOK_DECLARED`, `instinct.of` passes one entry per role
- **why**:
  - read: `src/domain.operations/learn/termsHook/` holds the target pick, rhachet's settings lock, the read, the write, and the add/remove transformers; only `TERMS_HOOK_DECLARED`, `isTermsHookCommand`, and two message strings name the learner
  - a copy duplicates the lock key rule restated from rhachet, so a change on rhachet's side would have to be found in two places (`rule.prefer.most-common-denominator`: lift at the second use)
  - rivals: a copy (rejected above); a state file alone with the hook entry hand-written by `rhx init` (rejected: the vision has `set --as enabled` add the entry, so a repo never edits settings by hand)
- **rework**: dirty — the lift touches every termsHook file, its tests, and the `learn.terms.hook` snapshots; a later reversal would undo both toggles
- **confidence**: 80%. low because the termsHook state read compares whole entries (`isDeepStrictEqual`), and an instinct entry per role may want a different drift rule
- **where**: `src/domain.operations/learn/termsHook/*`; the new `src/domain.operations/instinct/` toggle; vision `:407-419`
- **verdict**: open
