# fulcrum F060 · the-instinct-engine-holds-the-skeptic-grammar-until-a-second-role

- **fork**: peer review i004 r11 blocker.2 finds the "generic" instinct primitive wired to the skeptic: `stepInstinct` reads `.skepticism/` records, and `isInstinctLineMarked` hardcodes `read:`, `guess:`, `(record: …)`. either invert now (each `instincts.yml` entry declares its marks and verifier, injected as strategies), or keep the skeptic grammar in the engine until a second role declares instincts
- **taken**: keep it, and make the code say so. the false header line ("it knows no role") is struck; the header now names the skeptic grammar it holds and points here
- **why**:
  - read: `getOneInstinctsOfRole` finds `briefs/instincts/instincts.yml` under any linked role, and only `src/domain.roles/skeptic/briefs/instincts/instincts.yml` exists, so the skeptic is the one consumer of the engine
  - follows: `rule.prefer.most-common-denominator` lifts on proven reuse, never speculative; an injected-strategy contract designed for one consumer guesses the shape the second will need
  - follows: the defect the reviewer can name today is the false claim of genericity, which a reader would act on; that is repaired. the inversion itself ships no harm while one role uses it
  - rivals: invert now (rejected: a contract change to `instincts.yml` and the engine with no second consumer to shape it); move `instinct.of` out of the skeptic role now (rejected: same reason, and it would ship an empty role)
- **rework**: clean — the marks live in one transformer (`isInstinctLineMarked`) and the records read in one call (`getAllSkepticismContradictions`), so the lift moves two seams behind a strategy, no caller beyond `stepInstinct` changes
- **confidence**: 80%. the reason for low: the reviewer may weigh the skill-name collision a second role would meet (`instinct.of` ships in the skeptic) as a harm today
- **where**: `src/domain.operations/instinct/stepInstinct.ts` header; dream `dreams/v2026_11_27.lift.instinct-marks-and-verifier-as-injected-strategies.md`
- **verdict**: open
