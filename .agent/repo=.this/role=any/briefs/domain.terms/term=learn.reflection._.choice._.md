# domain.term: learn.reflection

term.chosen   = reflection
term.kind     = noun
term.boundary = learn   # the learner's skills, where a correction becomes a durable lesson
term.synonyms.forbidden:
- retro
- postmortem
- reflect (as a noun)

## .what

a **learn.reflection** is the persisted record of one seven-deep, seven-wide pass over one
correction a peer gave: seven depths (causes, each skepticized) and seven wides (fixes, each with
a kind and an owner). `learn.via.reflect` appends to it one record per turn; the Stop hook reads
it to name the next owed step. one json per slug; `closedAt` is null while it is open.

## .refs

- src/domain.operations/learn/reflect/Reflection.ts
- src/domain.operations/learn/reflect/daoReflection.ts
- src/contract/cli/learn.via.reflect.ts

## .reason

- `term=learn.reflection._.choice.reason.md`
