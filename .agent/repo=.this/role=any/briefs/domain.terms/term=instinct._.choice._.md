# domain.term: instinct

term.chosen   = instinct
term.kind     = noun
term.boundary = instinct
term.synonyms.forbidden:
- check        # a check grades a recorded fact; an instinct is a brain's judgment
- guard        # a guard holds a stone; an instinct speaks at a stop
- reviewer     # a reviewer grades an artifact against a rubric, at a route's gate
- hook         # the hook is the mechanism that fires it, never the act

## .what

one cheap brain ask at a stop: it reads what the seat said this turn, against one role's rules for
one question, and returns at most a few concerns. a role declares its instincts; the subconscious
runs them.

## .refs

- src/domain.operations/instinct/stepInstinct.ts            # one ask, the primitive
- src/domain.operations/instinct/stepInstinctsOfRole.ts     # every enabled instinct of a role
- src/domain.roles/subconscious/                            # the role that runs them

## .reason

- `term=instinct._.choice.reason.md`
