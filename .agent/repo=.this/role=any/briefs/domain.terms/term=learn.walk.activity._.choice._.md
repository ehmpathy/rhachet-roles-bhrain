# domain.term: learn.walk.activity

term.chosen   = activity
term.kind     = noun
term.boundary = learn.walk   # what the walk hooks saw of the seat at its turn edges
term.synonyms.forbidden:
- presence
- heartbeat
- usage

## .what

a **learn.walk.activity** is what the walk hooks record of a seat: when it was first seen, the
last Stop hook, the prompt that began the current turn, and the idle gap before that prompt. a
brain cannot count its own idle time, so the hooks stamp it at each turn's edge.

## .refs

- src/domain.operations/learn/walk/Walk.ts (`WalkActivity`)
- src/domain.operations/learn/walk/getOneWalkIdle.ts
- src/domain.operations/learn/walk/getOneWalkDue.ts

## .reason

- `term=learn.walk.activity._.choice.reason.md`
