# domain.term: occurrence

term.chosen   = occurrence
term.kind     = noun
term.boundary = reflect
term.synonyms.forbidden:
- hit (an occurrence is one line a pattern matched, with its place in a turn; a hit names the match alone)
- match (the regex matches; the occurrence is what the reflector counts and reports)

## .what
one line of a transcript that a `reflect.pattern` matched, with the turn it sat in and whether the turn ended on it. the reflector tallies occurrences per pattern; a stop check grades the occurrences of the last turn.

## .refs
- src/domain.objects/Reflector/OccurrenceReport.ts (`Occurrence`, `OccurrenceReport`)
- src/domain.operations/reflect/occurrences/asOccurrencesOfTurn.ts
- src/domain.operations/reflect/occurrences/getOneOccurrenceReport.ts

## .reason
- `term=reflect.occurrence._.choice.reason.md`
