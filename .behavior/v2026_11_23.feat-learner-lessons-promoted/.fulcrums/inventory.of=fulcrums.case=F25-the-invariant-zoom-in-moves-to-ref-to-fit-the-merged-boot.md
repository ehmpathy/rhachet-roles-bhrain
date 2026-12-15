# F25 — the via-routes zoom-in moves to ref to fit the merged boot

## .the fork
after the sync onto main (F24), the learner seat payload is about 10,043 of its 10,000 tokens.
main's education ref and skills, and this branch's craft-map, persona cues, and three skills,
each fit alone, but not together. two clamps fence the payload into a band:
`roleBootClamps [t0]` pins the budget at the owner's 10,000, and `[t4]` requires the budget to be
the least multiple of 250 above the payload. so the payload must land in (9,750, 10,000].
- move one say entry to ref, sized so the payload lands in the band
- cut a persona cue
- raise `budget.tokens`

## .taken, why
move `philosophy.entoolment-is-the-pinnacle.via-routes.md` from say to ref. seat payload: 9,895.
- a cue cut to fit a size is itself a blocker (`rule.require.a-cue-is-not-a-claim`), so the persona cues stay.
  the persona's ladder section did shrink to one line, by an earlier move: its five rungs and the
  "delete the brief" defect restate `philosophy.entoolment-is-the-pinnacle._.md.min`, which boots
  at say. that cut a restatement (a claim declared twice), not a cue
- via-routes at ref drops three lines from boot: "a route IS a 🔩 rigid skill", and the step →
  🪨 / sequence → 💧🔩 rows. the judgment → route row, "do not route what could be entooled", and
  the offroad row and blocker stay at say in the enskill min
- the budget is the owner's figure (`[t0]`), and F1 settled that the new laws fit it
- via-routes is a philosophy zoom-in: the argument, never the cue (`rule.prefer.rules-that-refout`).
  its cue stays resident twice: the said enskill rule's row (judgment at several points → pave a
  route), and the said parent philosophy's last line (the most general rigid skill is a route)
- it frees ~150 tokens, which lands in the band. a larger move overshoots: the invariant zoom-in
  (~330) took the payload to 9,702, which `[t4]` refused, since it asks for a 9,750 budget
- the glyph zoom-in's entry records why it stays at say, so it was never a candidate

## .rework
clean. move the one line back to `say`, and cut a different resource of ~45 to ~290 tokens.

## .confidence — 82%
why not higher: it demotes a zoom-in that was resident before this branch, to make room for
this branch's own additions.

## .where
- `src/domain.roles/learner/boot.yml`
- `src/domain.roles/__snapshots__/roleBootClamps.integration.test.ts.snap` (`payload: 9895`)

## .verdict
open.
