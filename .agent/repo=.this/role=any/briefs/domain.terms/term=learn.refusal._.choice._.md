# domain.term: learn.refusal

term.chosen   = refusal
term.kind     = noun
term.boundary = learn   # shared by reflect, walk, and the hook toggles
term.synonyms.forbidden:
- rejection
- denial
- validation error

## .what

a **learn.refusal** is a learner skill's answer to a call the caller must fix: a `ConstraintError`
rendered under `✋ ConstraintError:` with its reason and, where one exists, the fix to run. it
exits 2 and writes naught. the same call lands once its condition is met.

## .refs

- src/domain.operations/learn/asLearnerRefusal.ts
- src/domain.operations/learn/asLearnerRefusalLines.ts
- src/domain.operations/learn/getOneLearnPathRefusal.ts
- src/domain.operations/learn/getOneLearnTargetRefusal.ts
- src/domain.operations/learn/reflect/getAllReflectAnswerRefusals.ts
- src/domain.operations/learn/reflect/getAllReflectFixRefusals.ts
- src/domain.operations/learn/walk/getAllWalkStopRefusals.ts

## .reason

- `term=learn.refusal._.choice.reason.md`
