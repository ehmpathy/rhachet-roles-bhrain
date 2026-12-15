# domain.term: learn.step

term.chosen   = step
term.kind     = noun
term.boundary = learn   # the generic next-owed record, shared by reflect and walk
term.synonyms.forbidden:
- action
- todo

## .what

a **learn.step** is the next record an open reflection or walk owes, rendered the same way by
the hook, `open`, and `get`: a label, the question, the command. for a walk it is one stop or
the close; for a reflection it is one depth, one wide, or the close.

🟡 not `learn.walk.stop`. a stop is one station on a walk; a step is whatever is owed next,
which may be a stop.

## .refs

- src/domain.operations/learn/walk/asWalkOwedStep.ts
- src/domain.operations/learn/asLearnerOwedStepLines.ts

## .reason

- `term=learn.step._.choice.reason.md`
