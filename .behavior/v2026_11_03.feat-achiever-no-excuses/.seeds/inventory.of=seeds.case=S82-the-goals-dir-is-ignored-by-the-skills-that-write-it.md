# S82 — every goals dir is ignored by the skills that write it

## .said

> and our skills findsert the .goals dirs as gitignored right

> mandatory

## .settled

- the skills that write a goals dir findsert its ignore rule, in repo scope and route scope
- the rule is mandatory, never left to a repo's own ignore file
- the rule ignores the whole dir, so asks, goals, and status flags all stay out of git

## .landed

- `setGoalsDirIgnored` (widened from the asks-only rule) · wired into `getScopeDir` for both scopes and into `setAsk` · its integration test (a real `git check-ignore`, a nested branch dir, idempotence, an extant rule) · goal `achiever-goals-dir-ignored`
