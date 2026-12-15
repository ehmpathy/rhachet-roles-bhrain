# domain.term: learn.walk.due

term.chosen   = due
term.kind     = adj
term.boundary = learn.walk
term.synonyms.forbidden:
- ready
- overdue
- owed

## .what

a walk is **due** when the run has passed `everyMins` since the last walk and the seat woke from
an idle gap longer than `idleMins`. due reads activity only the walk hooks record, so on a tree
with the hooks off it is never due, and says so with the toggle.

## .refs

- src/domain.operations/learn/walk/getOneWalkDue.ts
- src/contract/cli/learn.via.walk.ts (`due`)

## .reason

- `term=learn.walk.due._.choice.reason.md`
