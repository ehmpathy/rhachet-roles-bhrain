# F13 — live browser tests need `playwright` in this repo, and chromium in CI

## .the fork

verification asks for a real test per critipath (`rule.require.experience-catalog-evolution`).
several critipaths are proven only by text clamps, and the expand playbook by a fake page:
- the expand clicks on a real page
- a held window that outlives its probe subagent
- a pdf read
- the reach and the full journey (cases 1, 7)

a live test needs `browser.start` to run here. it does not: this repo is on pnpm and carries no
`playwright`, so start dies at `get_chromium_version_from_playwright`. CI installs no chromium.

| option | cost |
|---|---|
| **a** add `playwright` as a devDependency, and `npx playwright install chromium` in CI; gate the live tests on it, fail loud | a CI change and a heavy dep, outside this wish's scope |
| **b** keep the fake-page clamps; grade those critipaths "named + sketched" at verification and record why | verification passes on thinner proof |

## .taken, and why at the time

**neither, yet.** the choice is a repo-wide dependency and CI decision, which this route cannot make
for its owner. the measures are written down in the dream
`v2026_10_12.fix.researcher-expander-playbook-smoke-against-a-fixture` (steps 1–5), ready for
option **a**.

## .rework

**clean** for **b** (a note in the verification yield). **dirty-ish** for **a**: CI config, a
lockfile change, and a gate on every runner. still one PR.

## .confidence — 60%

my lean is **a**: the round-7 defect showed a fake page can model the wrong semantics.

## .verdict

ruled 2026-10-14 by the owner: **option b**. no `playwright` devDependency, no CI chromium. the
critipaths that need a live browser pass verification as designed and text-clamped, not
live-tested (seed S11). the dream
`v2026_10_12.fix.researcher-expander-playbook-smoke-against-a-fixture` stays caught, should the
call ever turn.
