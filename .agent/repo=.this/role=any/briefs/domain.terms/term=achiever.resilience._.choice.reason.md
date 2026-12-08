# domain.term.choice.reason: resilience

## .etymology

a goal that meets a wall is not done, and a reply that says so with no act behind it is an excuse. resilience is the trait that turns the wall into a next move. it is the word for the whole class of stop checks; the check (`via.solution`, `via.charter`) is the route out.

rejected:
- `grit` — a mood; the check grades an act and a holder, never a mood
- `persistence` — a clone can persist at the same failed move; resilience asks for a new one

## .evidence

- two ties, one per check: a solution tie (`act: <command>`) and a charter tie (`owed by <holder>: <command>`)
- both checks share one hold count, so the cap holds across them

## .invariants

- a check holds a stop only for an excuse its own tie class owns
- a cap of holds per turn passes the stop with a note, never a loop
