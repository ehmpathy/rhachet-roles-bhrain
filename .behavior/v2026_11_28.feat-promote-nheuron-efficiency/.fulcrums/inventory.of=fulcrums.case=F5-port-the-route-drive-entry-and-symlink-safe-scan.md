# F5 — port the isolated `cli/route.drive` entry and the symlink-safe bind scan

## .the fork
the wish lists `patches/rhachet-roles-bhrain.route-drive.integration.test.ts` with #871. that suite
proves an earlier patch, absent from `rhachet-roles-bhrain@0.44.1.patch`: (1) `route.drive.sh`
loads `cli/route.drive` (114 modules), not the `cli/route` barrel (1,351); (2)
`getAllBindFlagsByBranch` never walks a symlink and survives a symlink loop. neither is upstream:
`package.json` exports no `./cli/route.drive`; `route/bind/` has no `lstat` or symlink guard.

- (a) port both, so the suite runs green against source
- (b) drop the suite; the fast drive nudge front already answers boot and stop in ~10 ms

## .taken
(a). the front delegates every doubtful call to stock (blocked, malfunction, review round, multi
bind). each of those still boots node, so the barrel cost stays on the slow path. the isolated
entry follows `rule.require.isolated-cli-subpath-exports`. the scan change is deviation 2 of #868
(F3) on the stock side, so front and stock agree.

## .rework
clean: one subpath export, one skill line, one scan guard.

## .confidence
85%.

## .where
5.1 execution, #860 (the drive cost cut) and #868 (deviation 2).
