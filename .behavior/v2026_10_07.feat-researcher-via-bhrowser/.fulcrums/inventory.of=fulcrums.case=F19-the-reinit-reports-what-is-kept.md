# F19 — the idempotent re-run of `init.research` and what it reports

## .the fork

5.3's ergonomics review found that a second `init.research` on one branch prints a bare
`🦉 hooda thunk?` header — no list, so the human cannot tell what is in place. a test-intent lane
reads any repair as a rewrite of the integration lock `kept: []`, an unrequested contract change.

- **A** keep the bare header and the lock as they were; catch a dream for the status line
- **B** repair the re-run to list what it kept, and re-shape the lock

## .taken — A, and why

the wish is bhrowser-first and names no re-run fix. the repair changed a contract the wish did
not touch, and a lock re-shaped to pin it reads as test intent rewritten. the defect is real but
small, and the clean move is its own change. the lock `kept: []` is restored as it stood on main,
and the dream `v2026_10_12.fix.init-research-rerun-lists-what-is-kept` holds the shape.

## .rework — clean

one early-return branch, one integration assertion, one snapshot entry — in either direction.

## .confidence — 80%, and why low

5.3 is a completion phase (*"if you detect it, you fix it"*), so a council may want the repair
in this tree after all.

## .verdict

open — for the council.
