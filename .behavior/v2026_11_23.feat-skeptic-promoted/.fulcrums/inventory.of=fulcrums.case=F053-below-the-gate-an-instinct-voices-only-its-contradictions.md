# fulcrum F053 · below-the-gate-an-instinct-voices-only-its-contradictions

- **fork**: the vision says a slug below 9 in 10 "stays silent while its peer may speak" (`1.vision.yield.md:435`, `:362`), and also that a `hard` entry below the gate "runs `soft` whatever it declares" (`:431`). the code took only `:431`: an entry with no replay ran soft and said every brain concern, at a measured 60–69% right (research 5). peer review i001 r1 blocker.4 named it under `rule.forbid.checks-that-cry-wolf`. so either below the gate an entry says naught, or it says only what cannot cry wolf
- **taken**: one gate, two effects. below 0.9 (or no replay), the entry still asks and its brain concerns land in `output.response.json`, but only its recorded contradictions are said or held (`asInstinctConcernsVoiced`); at or above, it voices all, soft or hard as declared. unvoiced concerns never meet the loop guard, so an earned voice later still says them
- **why**:
  - `rule.forbid.checks-that-cry-wolf` allows a notice only where it "fires only on a recorded contradiction"; the `.skepticism/` check is that, by construction (a hash compare)
  - both vision lines then hold: `:431` (hard demotes to soft) governs how hard; `:435` (silent below the gate) governs what is said
  - rivals: say naught below the gate (rejected: the record check costs no brain and cannot misfire, so to mute it buys no trust); keep it as shipped (rejected: the rule and the vision both forbid it)
- **rework**: clean — one transformer at one call site, `stepInstinctOfEntry`
- **confidence**: 85%. the reason for low: a reader of `:435` alone may expect no output at all, contradictions included
- **where**: `src/domain.operations/instinct/asInstinctConcernsVoiced.ts`, `stepInstinctsOfRole.ts`, `stepInstinct.ts` (the `contradictions` field), `instincts.yml`, `define.skeptic.instinct-via-subconscious.md`
- **verdict**: open
