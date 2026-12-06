# F04 — the supply gap surfaces at init, as a warn

## .the fork

- **A** briefs only — the probe meets the gap at `browser.start`, mid-route
- **B** `init.research` checks that `rhachet-roles-bhrowser` resolves, and **warns** in its tree
- **C** `init.research` **halts** when it does not resolve

## .taken — B, and why

A meets the gap late, inside a parallel subagent, where the temptation to fall back to
`websearch` is strongest. C refuses a route whose first three stones need no browser. B surfaces
the gap at the first command the human runs, with the paste-able fix, and lays the route anyway.

## .rework — clean

one branch in `computeOutputTree` and one resolve check in `initResearchDir`; reversible.

## .confidence — 75%, and why low

measured 2026-10-07 in this repo: the package is installed and `rhx browser.start` still fails —
the `playwright` role was never linked. so a package-resolve check would pass a broken supply. the
check must test that the `browser.start` **skill** resolves for the consumer's `rhx`, and name two
fixes (install, or link). how to test skill resolution cheaply is a blueprint call.

## .verdict

overruled by the wisher, 2026-10-07 (seed S05): no check. init.research prints a static guidance line.