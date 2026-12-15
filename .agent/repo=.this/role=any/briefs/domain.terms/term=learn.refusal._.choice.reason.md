# domain.term.choice.reason: learn.refusal

## .etymology

the skill declines to act and says why, and the caller can try again. `refusal` names that act
from the skill's side. the word is settled elsewhere in this repo under another boundary
(`route.guard.budget.grant.refusal`), so this sense carries `learn`.

rejected alternatives:

- `rejection` — implies a verdict on the caller's work; a refusal is about one call
- `denial` — claimed by `fs.error.denial` (a permission fault)
- `validation error` — names the mechanism; a refusal also covers order and turn gates

## .disputes

none raised yet.

## .evidence

- `asLearnerRefusal` builds the `ConstraintError`; `asLearnerRefusalLines` renders it as a tree
- each `get*Refusal(s)` op returns the refusals one call earns, or none
- every refusal has a clamp in the integration suites that proves the same call lands once its
  guard is met

## .invariants

- a refusal exits 2 and writes no state
- a refusal names its reason; it names a fix wherever a single command resolves it
