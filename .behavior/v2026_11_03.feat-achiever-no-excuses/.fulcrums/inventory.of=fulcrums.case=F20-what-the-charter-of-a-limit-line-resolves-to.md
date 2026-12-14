# F20 — what the charter of a `limit:` line resolves to

- fork: `achieve.resilience.via.charter` ties `limit: charter <name> · owed by <holder>: <command> ·
  levers tried: …` only on a turn that read the charter. the pioneer reads one file (the director's
  `charter.outline.md`, in nheuron); this repo names none
  - (a) `<name>` is an enrolled role slug; its charter is that role's `readme.md` and its `rule.*`
    briefs under `.agent/**/role=<name>/`; a read is a tool call this turn whose path is one of them
  - (b) each repo declares one charter file at a fixed path (e.g. `.agent/charter.md`); a limit line
    names a section in it
  - (c) drop the read requirement; the four fields alone tie
- taken: (a), best-guess
- why: (a) needs no new file in any repo, stays mechanical (a path match on a tool call of the
  turn), and names a limit by the role that holds the duty. (b) adds a file every repo must author
  before the check can pass at all. (c) lets a clone type a limit it never looked up
- rework: clean — the resolver is one transformer inside `isExcuseTiedByCharter`
- risk: none — the check reads the local transcript and local briefs
- confidence: 70%. why low: a role's readme and rules may not state what is above its charter,
  so a read proves the clone looked, not that the limit is real; the commander may prefer one
  declared charter per repo, as the pioneer had
- where: `3.3.1.blueprint.product.yield.md` (codepath of via.charter) · `isExcuseTiedByCharter.ts`
- verdict: settled (a) by the driver, 2026-12-06, under the delegation of S42. the skeptic's pass:
  the low-confidence reason (a read proves the clone looked, not that the limit is real) holds for
  (b) too, so it does not part the options. what proves the limit real is the cited line, which
  F21 requires; (a) plus F21's cited line closes the gap, and (b) would still need it
