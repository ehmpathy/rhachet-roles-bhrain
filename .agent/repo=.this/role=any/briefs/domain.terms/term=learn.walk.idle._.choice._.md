# domain.term: learn.walk.idle

term.chosen   = idle
term.kind     = noun
term.boundary = learn.walk
term.synonyms.forbidden:
- pause
- gap
- away

## .what

a seat's **idle** is the minutes it sat with no turn: the gap from the last Stop to the next
prompt, which the prompt hook records. `null` when unknown. a call by hand with no prompt since
the last Stop falls back to the time since that Stop.

## .refs

- src/domain.operations/learn/walk/getOneWalkIdle.ts
- src/domain.operations/learn/walk/Walk.ts (`WalkActivity.idleBeforeMins`)

## .reason

- `term=learn.walk.idle._.choice.reason.md`
