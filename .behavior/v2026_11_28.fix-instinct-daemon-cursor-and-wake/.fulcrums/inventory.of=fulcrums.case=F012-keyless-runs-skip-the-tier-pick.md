# F012 · a keyless run skips the brain tier pick; the live-brain test fails loud where it asks

- **the fork:** the jest brain global setup meets an absent test-brain key. (a) log one line and skip the tier pick; a keyless run then holds only suites that call no model, and each live-brain test demands its key in `genTestBrainContext` with a `ConstraintError` and its `rhx keyrack set` hint · (b) throw a `ConstraintError` in the global setup, so no suite runs without the key
- **taken:** (a)
  - the setup is shared by every integration suite, most of which call no model. (b) would fail the whole run, those suites included, for a resource only some need
  - the demand is not hidden. measured 2026-11-29: a keyless integration run over `src/domain.operations/reflect` failed 4 `stepReflect` cases with `✋ ConstraintError: a live-brain test needs OPENROUTER_API_KEY` and the keyrack hint, at `genTestBrainContext.ts:103`
  - so the absent resource fails loud at the test that needs it, which is the cheapest moment with the exact fix (`rule.require.failfast`, code.test)
- **rework:** clean — one `return` becomes one `throw` in `jest.brain.globalSetup.ts`
- **confidence:** 85% — a reader who wants every run to hold every key would take (b)
- **where:** `jest.brain.globalSetup.ts`, `src/.test/genTestBrainContext.ts:101`
- **verdict:** awaited
