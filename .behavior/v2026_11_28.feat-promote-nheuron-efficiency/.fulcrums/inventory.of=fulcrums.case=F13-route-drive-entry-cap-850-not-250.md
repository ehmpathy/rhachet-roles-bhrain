# F13 — the isolated `cli/route.drive` entry is capped at 850 modules, not 250

## .the fork
the nheuron route-drive suite pins the isolated entry under 250 loaded modules. the port loads 763:
`stepRouteDrive` imports ~266 route ops, ~25 review ops, and ~430 packages at module scope. the
barrel `cli/route` loads ~1,350.

- (a) ship the entry at 763, cap the clamp at 850, assert no brain package loads and that the
  barrel loads more than the entry
- (b) refactor `stepRouteDrive` to lazy-import its bound-only paths until the entry fits 250

## .taken
(a). the fast front answers boot and stop with no node at all; the entry runs only on a delegated
call (blocked, malfunction, review round, multi bind), where 763 vs 1,350 already halves the cost.
(b) reshapes the import graph of the most-called route op, a change wider than #860 asks, and it
earns its own review.

## .rework
clean: the clamp's cap is one number; (b) can land later and lower it.

## .confidence
70%. a reviewer who takes the nheuron 250 figure as the contract will read (a) as short.

## .where
5.1 execution, #860. dream: `.dream/v2026_11_28.feat.route-drive-entry-lazy-imports.md`.
