# domain.term: verdict

term.chosen   = verdict
term.kind     = noun
term.boundary = achiever
term.synonyms.forbidden:
- outcome (an outcome is what a goal delivers; a verdict is what a check concludes about a turn or a close)
- result (a result is any return value; a verdict is one of a closed set of conclusions)

## .what
the conclusion a stop check or a done check reaches: `pass`, `hold`, or `capped` for a stop; `done`, `refused`, or `timeout` for a done check. a verdict is read once and drives one act: let the stop pass, hold it, or refuse the close.

## .refs
- src/domain.operations/achieve/resilience/setStopVerdictOfResilience.ts
- src/domain.operations/goal/getGoalGateVerdict.ts

## .reason
- `term=achiever.verdict._.choice.reason.md`
