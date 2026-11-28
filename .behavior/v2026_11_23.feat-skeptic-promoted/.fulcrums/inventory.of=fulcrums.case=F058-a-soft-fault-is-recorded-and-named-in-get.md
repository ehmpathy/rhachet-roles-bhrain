# fulcrum F058 · a-soft-fault-is-recorded-and-named-in-get

- **fork**: peer review i004 r10 blocker.1 finds that a faulted soft ask leaves no trace. the vision's pit-of-success line said the next turn opens on one `💥 MalfunctionError:` line in the seat; case=9 `[t5]` says a soft fault never speaks into the seat. pick one: say the fault into the seat, or record it and name it in `get`
- **taken**: record it and name it in `get`. a soft ask that faults writes `output.fault.json` (class, headline, hint) beside its other artifacts, rethrows, and `rhx instinct.of get` shows `last ask: <on>, 💥 faulted: <class>: <headline>` per instinct
- **why**:
  - read: case=9 `[t5]` (the demo the vision itself itemized) holds the seat silent on a soft fault; the pit-of-success line was the outlier, so the vision line was revised to match the demo
  - follows: a soft instinct is opt-in and advisory; a fault line into every next turn would make one broken brain slug a nag on each turn, which `rule.forbid.checks-that-cry-wolf` forbids for a notice that fires on every prompt
  - read: `stepInstinct.integration.test.ts` `[case1][t2]` (an unregistered brain → `output.fault.json` holds `ConstraintError` and the headline); `asInstinctLastAskShown.test.ts` (the four renders); the acceptance snap shows `last ask: none yet` per instinct
  - rivals: say the fault into the seat once per fault class (rejected: a dedupe store for a soft path, and still a voice the human did not ask for); log only (rejected: that was the defect, a dead instinct indistinguishable from a quiet one)
- **rework**: clean — a seat line can be added later on top of the same fault record, no contract changes
- **confidence**: 85%. the reason for low: the reviewer asked for an acceptance case with a stubbed brain failure; the clamp sits at integration grain, since the acceptance surface has no seam to stub the brain
- **where**: `src/domain.operations/instinct/meter/withInstinctAskFaultRecorded.ts`, `asInstinctAskFaultRecord.ts`, `asInstinctLastAskShown.ts`, `src/contract/cli/instinct.of.ts`, `1.vision.yield.md` pit of success
- **verdict**: open
