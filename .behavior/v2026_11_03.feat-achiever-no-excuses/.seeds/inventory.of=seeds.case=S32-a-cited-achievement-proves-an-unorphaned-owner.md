# S32 — a cited achievement ties only with an unorphaned route.owner

## .said

> does citing an open init.achievement record count as a tie? ; yeah, it should prove that that route has an unorphaned route.owner
> should we make this tree dependent on the route.owner tree? do you see that behavior? probably should, you can expect it to be built

## .settled

- a reply line that cites an open init.achievement record ties its unsolved state only when that route has a live owner: `route.owner` reads it as owned, never orphaned
- this route depends on the route.owner work (bhrain #863, #872); it is expected to be built, and the tie is designed against it

## .landed

- F12 records the dependency and the tie rule
