# domain.term: learn.reflection.marker

term.chosen   = marker
term.kind     = noun
term.boundary = learn.reflection   # the live flag beside one reflection record
term.synonyms.forbidden:
- flag
- lock
- sentinel

## .what

a **learn.reflection.marker** is the empty `<slug>.open` file beside a reflection's json in the
learner cache. it stands only while the reflection is live: open, and under the stall cap. the
Stop hook shim globs for it in bash, so a stop with no live reflection never starts node.

## .refs

- src/domain.operations/learn/reflect/daoReflection.ts (`setOne`, `delOne`, `delMarkersStale`)
- src/domain.roles/learner/skills/learn.via.reflect.sh

## .reason

- `term=learn.reflection.marker._.choice.reason.md`
