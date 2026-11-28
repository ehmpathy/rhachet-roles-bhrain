# domain.term: artifact.tool.skill.of

term.chosen   = .of
term.kind     = adj (a skill name form: `<concept>.of`)
term.boundary = artifact.tool.skill
term.synonyms.forbidden:
- .for         # reads as a purpose, not an owner
- .by          # `review.by` names who reviews, a different relation

## .what

the name form of a skill that acts on one concept as one owner holds it: `rhx instinct.of --role
skeptic get`. the `.of` says the owner is a required argument, so `instinct.of` reads *the instincts
of a role*. the primitive without an owner keeps the bare name (`rhx instinct`).

## .refs

- src/domain.roles/skeptic/skills/instinct.of.sh
- src/contract/cli/instinct.of.ts

## .reason

- `term=artifact.tool.skill.of._.choice.reason.md`
