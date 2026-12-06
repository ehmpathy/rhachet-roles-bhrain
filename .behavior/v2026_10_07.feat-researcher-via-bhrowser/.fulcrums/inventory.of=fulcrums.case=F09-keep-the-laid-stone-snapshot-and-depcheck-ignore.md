# F09 — keep the laid-stone snapshot as is, and keep the depcheck ignore of the linked bhrowser role

## .the fork

two peer lanes, one round, opposite asks on one artifact:

| lane | ask |
|---|---|
| behavior-intent (r010 nitpick.5) | snap more laid stones from `dist` — 3.1, 3.3, 4, 5.1, 5.2 |
| arch-defects (r011 nitpick.7) | snap fewer — the 621-line snapshot duplicates `src/`; use `toContain` |

and r011 nitpick.7 also asks to drop `.depcheckrc.yml`'s ignore of `.agent/repo=bhrowser/**` as dead
config in CI.

## .taken, and why at the time

**keep both as they stand.**

- the snapshot covers exactly the two stones that carry the commands a clone types (1.2, 2). a
  rendered `dist` diff of those is the review surface for every change to them. the other five
  carry one-word vocabulary deltas, which `toContain` clamps. `dist` ships the templates dir whole,
  so two snapped stones prove the copy for all
- the depcheck ignore guards a local lint run after `rhx roles link --repo bhrowser`, which the
  setup tells every researcher repo to run, this one included. the linked role is gitignored foreign
  code that imports `playwright`, the same case as the extant `.agent/.actors/**` ignore. in CI it
  is inert

## .rework

**clean.** either change is one test file plus a resnap, or one yaml line.

## .confidence — 85%

the reviewers disagree, so the snapshot's scope is a taste call. the depcheck reason is measured:
lint failed on the linked role before the ignore landed.

## .where

`blackbox/init.research.acceptance.test.ts` · `.depcheckrc.yml`

## .verdict

open — for the council.
