# F4 — route.stack and the owner mark ship as subsets of #348 and #863, which stay open

## .the fork
#348 asks a route stack plus a navigator role, auto vs explicit pop, a depth cap. #863 asks
`route.owner get|set|del`, three owner kinds (tree, clone, suber), an orphan sweep, a 30m clock.
#870 and #872 carry only the push/pop/get verbs, the per-clone pin, and a read of the owner mark.

- (a) close #348 and #863 with this pr
- (b) ship the subset; the pr body says which part of each this covers; both stay open

## .taken
(b). the subset is the substrate both issues assume. the navigator role, the suber kind, the orphan
clock and the `route.owner` verbs are new contracts this wish does not carry. the patch reads
`owner.serial` and never writes it; a refusal names `rhx route.owner set`, a verb this package will
not have until #863 ships. the pr body names that gap.

## .rework
clean: a pr-body edit.

## .confidence
90%.

## .where
pr body, at 5.1.
