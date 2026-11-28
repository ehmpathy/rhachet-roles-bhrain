# domain.term: instinct.filter

term.chosen   = filter
term.kind     = noun
term.boundary = instinct
term.values:
- reply        # the seat's final text this turn
- exchange     # the human's ask, then the seat's final text
term.synonyms.forbidden:
- scope        # `review.scope` names which files a review reads
- view         # names no cut

## .what

which part of one turn's transcript an instinct reads. `reply` keeps the seat's last text; `exchange`
keeps the human's ask before it too, for an instinct whose question is about the ask. tool calls and
their output never pass the filter. the cli flag is `--filter reply | exchange`.

## .refs

- src/domain.operations/instinct/asInstinctTextFromTranscript.ts   # the one cut, both values

## .reason

- `term=instinct.filter._.choice.reason.md`
