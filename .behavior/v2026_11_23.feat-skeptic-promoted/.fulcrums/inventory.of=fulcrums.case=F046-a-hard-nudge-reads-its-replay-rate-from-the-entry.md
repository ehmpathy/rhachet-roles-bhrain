# fulcrum F046 · a-hard-nudge-reads-its-replay-rate-from-the-entry

- **fork**: an entry may run `hard` only once its replay clears 9 in 10; below it, it runs `soft` whatever it declares, and `get` says so (vision `:431`). the run must learn whether the gate cleared. either the entry carries its measured rate in `instincts.yml`, the run reads a replay result file the evals write, or the run reruns the replay itself
- **taken**: the entry carries `replay: { rate: <0..1>, brain, cases, on }`, the measured fraction of right flags and the read it rests on (a rate with no provenance fails at parse, r10 i004 blocker.2); `hard` holds only at `rate >= 0.9`, else the run demotes it to `soft`. an absent `replay` reads as not cleared
- **why**:
  - the rate is a fact the author ships beside the entry, so a reviewer reads the claim and the nudge in one diff, and the eval (26.7) that measured it is cited beside it
  - absent reads as not cleared, so a new entry can never block by default (`rule.forbid.checks-that-cry-wolf`)
  - rivals: a result file the evals write (rejected: a gitignored log would vary per clone, and a committed one is the same fact at a second path); a rerun at stop time (rejected: a replay costs many asks, at every stop)
- **rework**: clean — one optional field and one pure leaf, `asInstinctNudgeEffective`
- **confidence**: 70%. low because a self-declared rate can go stale as the rules change; the eval must restate it, and naught here checks that it did
- **where**: `asInstinctsConfig.ts`, `asInstinctNudgeEffective.ts`
- **verdict**: open
