# domain.term: turn

term.chosen   = turn
term.kind     = noun
term.boundary = reflect
term.synonyms.forbidden:
- round (this repo uses `round` for one pour of a review guard)
- exchange (a turn is one human prompt and all that the clone did after it, never one message pair)

## .what
one human prompt in a session transcript and every step the clone took until the next prompt: its words, its tool calls, and their results. the reflector tallies patterns per turn; a stop check grades the last turn.

## .refs
- src/domain.operations/reflect/occurrences/genTranscriptTurnFold.ts (`TranscriptTurn`)
- src/domain.operations/achieve/resilience/getOneTurnOfSession.ts

## .reason
- `term=reflect.turn._.choice.reason.md`
