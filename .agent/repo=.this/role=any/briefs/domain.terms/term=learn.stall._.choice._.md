# domain.term: learn.stall

term.chosen   = stall
term.kind     = noun
term.boundary = learn   # shared by reflect and walk
term.synonyms.forbidden:
- miss
- strike

## .what

a **learn.stall** is one turn that ended with an open reflection or walk and no new record in
it. the count resets to 0 on any record. past `stallsMax` (2) the hook lifts its block, so a
stuck seat is let through rather than trapped.

## .refs

- src/domain.operations/learn/reflect/asReflectionsWeighed.ts
- src/domain.operations/learn/reflect/getOneReflectionUnderStallCap.ts
- src/domain.operations/learn/reflect/REFLECT_RULES.ts (`stallsMax`)
- src/domain.operations/learn/walk/isWalkRearmed.ts

## .reason

- `term=learn.stall._.choice.reason.md`
