# fulcrum F048 · the-record-check-runs-in-the-instinct-primitive

- **fork**: the vision puts the `.skepticism/` citation check in skeptic (`:436`, `:694`). read: `asInstinctTextPrefiltered.ts:6` is role-agnostic and already drops every line that carries `(record: …)` before the brain is asked. so either the check runs inside `stepInstinct`, beside the prefilter, or it runs only for skeptic, and every other role's prefilter trusts a mark no check verifies
- **taken**: the check runs in `stepInstinct`, on the filtered text before the prefilter, and its contradictions lead the brain's concerns. the record operations live in `src/domain.operations/skepticism/`; the writer skill `skepticism.record` ships in skeptic, so the records stay skeptic's to write
- **why**:
  - the prefilter's trust in `(record: …)` is sound only because the check verifies it. split the two, and a cited slug that names no record passes every judge, a free pass by construction
  - the check is deterministic (a file read and a hash compare), so it costs no ask and cannot cry wolf (`rule.forbid.checks-that-cry-wolf`)
  - rivals: a skeptic-only check (rejected above); drop `(record: …)` from the prefilter so the brain judges cited lines (rejected: the brain cannot read the record, so it would flag a backed claim as unbacked, the false flag the prefilter exists to stop)
- **rework**: clean — the check is one call in `stepInstinct`; a move behind a per-entry flag is one field in `instincts.yml`
- **confidence**: 85%. low because it reads against the vision's text, though not its intent
- **where**: `stepInstinct.ts`, `src/domain.operations/skepticism/`
- **verdict**: open
