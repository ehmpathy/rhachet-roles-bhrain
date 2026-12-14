# domain.term: goal.tree

term.chosen   = goal.tree
term.kind     = noun
term.boundary = achiever
term.synonyms.forbidden:
- goal.memory (the prior name of the same store; it stays as an alias for one release)

## .what
the store of a clone's goals, linked into a tree. a goal sits `under` a parent, `blends` peer goals into one act, and is `blockedBy` goals that must close first.

## .refs
- src/domain.objects/Achiever/AchieverGoal.ts (`under`, `blends`, `blockedBy`)
- src/domain.operations/goal/setGoal.ts
- src/domain.roles/achiever/skills/goal.tree.set.sh · goal.tree.get.sh

## .reason
- `term=achiever.goal.tree._.choice.reason.md`
