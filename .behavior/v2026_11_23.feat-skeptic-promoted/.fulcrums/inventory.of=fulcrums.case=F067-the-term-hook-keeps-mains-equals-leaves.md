# fulcrum F067 · the-term-hook-keeps-mains-equals-leaves

- **fork**: a peer reviewer (5.3 i002, ergo-snapshot-visual-blemishes, nitpick.1) found `learn.terms.hook` renders its leaves `status = …`, `state = …`, `hook = …` while `instinct.of` and `skepticism.record` render `state: …`, `takes effect: …`. either move the term hook to `:` in this change, or keep main's grammar and move every `key = value` leaf of the learner at once later
- **taken**: keep the term hook on main's `=` leaves; the move of the learner's leaves to `:` is a dream
- **why**:
  - read: `git show origin/main:src/contract/cli/learn.terms.hook.ts` renders `status = disabled`, `status = enabled`, `hook = …` (lines 128, 162, 172, 226). the `=` grammar is the learner's, from before this route
  - read: `learn.terms.hook.integration.test.ts` asserts `status = …` across its cases; the learner journey snap pins every leaf. a move to `:` reaches each of them, a rider's whole surface, for a nitpick on a peer's render
  - follows: the new skeptic clis took `:` because a reviewer of this same stone (i001 blocker.1) asked that their own trees use one grammar. the term hook is the learner's tree, not the skeptic's; the split it shows is learner-versus-skeptic, which predates F063
  - rivals: move the term hook to `:` now (rejected: it fails CLEAN, a rider's whole surface churns on a cosmetic grade) · move the skeptic clis back to `=` (rejected: it undoes the i001 repair, and `:` is the grammar the treestruct rules use)
- **rework**: clean. a sedreplace of the leaf keys in `learn.terms.hook.ts` and its tests, then a resnap
- **confidence**: 80%. why not higher: the reviewer reads two toggles a seat runs back to back; the seat does meet two grammars, the cost is real if small
- **where**: `src/contract/cli/learn.terms.hook.ts`; dream `.dream/v2026_11_28.fix.learner-leaves-use-colon.md`
- **verdict**: open
