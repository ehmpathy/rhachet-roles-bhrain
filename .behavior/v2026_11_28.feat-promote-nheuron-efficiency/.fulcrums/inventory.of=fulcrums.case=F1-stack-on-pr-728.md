# F1 — stack this branch on pr #728, not on main

## .the fork
#871 and #872 rewrite route bind and the status line cache. open pr #728
(`beav/fix-statusline-reads-a-cached-route-file`) already edits the same files
(`route/bind/setRouteBind.ts`, `setRouteBindFlag.ts`, `delRouteBind.ts`, `statusLine/**`,
`stepRouteDrive.ts`, `contract/cli/route.ts`, `driver/skills/route.status.line.sh`).

- (a) base on `main`: port the nheuron patch hunks against main; #728 then conflicts on merge
- (b) base on #728's head: port the hunks on top of the status-file reader; the pr names #728 as its base

## .taken
(b). the wish says build on #728, never twin it. #728 is mergeable and green
(45 success, 1 skipped). the nheuron patch was cut against `0.44.1`, which predates #728, so its
status-line hunk targets the node path that #728 demotes to a fallback. on #728's base, the
per-seat read lands in the status-file pointer instead.

## .rework
clean while no commit exists: a rebase onto main if the commander rejects the stack. once commits
land, rework grows with the status-line hunks.

## .confidence
85%. a stacked pr waits on #728's merge; if #728 stalls, this pr stalls with it.

## .where
5.1 execution, the first git move.
