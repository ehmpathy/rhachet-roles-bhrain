# fulcrum F056 · the-settings-hold-restates-rhachets-lock-until-it-exports-one

- **fork**: the toggle's read-modify-write of `.claude/settings` must exclude rhachet's own writers (`rhx init`, `rhx enroll`). rhachet holds `withRepoMutex` but does not export it. so either restate its dir and key rule here, add a guard that the restated rule still matches, or hold no shared lock. peer review i001 r7 nitpick.2 named the tie
- **taken**: restate the dir (`.agent/.actors/.locks/`) and the key (the file's real path, relative to the repo root) in `withClaudeSettingsHold`, with a `.note` that names the tie, against the pinned rhachet; consume the export once ehmpathy/rhachet#776 lands
- **why**:
  - rivals: no shared lock (rejected: a concurrent `rhx enroll` would drop the toggle's Stop entry, or the reverse); a match guard (rejected: it reads rhachet's internals a second time to check the first read, so it shares the tie it would guard)
  - the pin holds the rule still; a bump that changes it is the moment #776 is due
- **rework**: clean — one file swaps its restated rule for the import
- **confidence**: 80%. the reason for low: a rhachet bump could move the rule before #776 ships, and no check would catch it
- **where**: `src/domain.operations/claude/settingsHook/withClaudeSettingsHold.ts`
- **verdict**: open
