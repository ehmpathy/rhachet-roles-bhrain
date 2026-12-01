# fulcrum F051 · the-ask-ships-its-timeout-before-its-output-cap

- **fork**: the vision sets a per-ask budget in this route (`1.vision.yield.md:344`): an output cap at the 500-token gate, and a timeout that fails open. read: `rhachet-brains-anthropic` `genBrainRepl.js:205-218` passes `systemPrompt`, `model`, tools, `outputFormat`, and `stderr` to the sdk's `query`, and no output cap; `brain.ask` takes none. so either this route patches the brain package to carry a cap, or it ships the half it owns and hands the other half to the package
- **taken**: the timeout ships: `stepInstinct` bounds each ask at `INSTINCT_ASK_TIMEOUT_MS` (25s, below the hook's 30s kill) through the paved `withDeadline`, which gains an optional error factory so the fault names the instinct's fix rather than the review's env knob. the output cap is caught as a reseed dream for the brain package
- **why**:
  - a cap is a contract of the brain package; a second patch here would fork its surface beside the extant one, and a cap the sdk can carry belongs where every caller gets it
  - the timeout is the half that stops a runaway ask; the cap bounds cost per ask, and the capped `concerns` shape already bounds the visible reply
  - rivals: extend the extant `patches/rhachet-brains-anthropic@0.4.3.patch` with a cap (rejected: the patch is the package's debt, and a larger one is harder to retire); no budget at all until the package lands one (rejected: the timeout is ours and cheap)
- **rework**: clean — once the package takes a cap, `stepInstinct` passes one more field
- **confidence**: 80%. the reason for low: the vision says "in this route", and a reader may hold the cap to that
- **where**: `src/domain.operations/instinct/stepInstinct.ts`, `src/domain.operations/review/withDeadline.ts`, `.dream/v2026_11_27.reseed.brain-repl-output-cap.md`
- **verdict**: open
