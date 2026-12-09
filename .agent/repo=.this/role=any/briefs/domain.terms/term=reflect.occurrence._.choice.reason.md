# domain.term.choice.reason: occurrence

## .etymology

a pattern is a class; an occurrence is one instance of it, as an event is one instance of a kind. the word pairs with `reflect.pattern` the way a species pairs with one specimen.

rejected:
- `hit` — it names the regex match alone, with no turn and no close
- `match` — it is the act of the regex; the reflector counts what the match found in a turn

## .evidence

- the report object, `OccurrenceReport`, and the operations `asOccurrencesOfTurn` and `getOneOccurrenceReport` all name the noun
- both consumers, the reflector tree and the stop checks, read the same object

## .invariants

- an occurrence belongs to exactly one pattern and one turn
- an occurrence counts once, even where a session sits in two files
