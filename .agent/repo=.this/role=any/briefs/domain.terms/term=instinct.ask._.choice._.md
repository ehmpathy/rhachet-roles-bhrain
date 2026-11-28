# domain.term: instinct.ask

term.chosen   = ask
term.kind     = noun
term.boundary = instinct
term.synonyms.forbidden:
- run          # `review.run` names a review's grain
- call         # names the transport, not the unit of spend
- invocation   # names the cli act

## .what

one instinct's one judgment of one turn, and the unit `instinct._.cost` meters. each ask leaves a
log dir under `.log/bhrain/instinct/`, graded `metered`, `refused` (the prefilter skipped it, at no
cost), or `unknown` (it reached a brain and left no usage).

## .refs

- src/domain.operations/instinct/meter/InstinctAskRecord.ts   # the trail's artifacts
- src/domain.operations/instinct/meter/getOneInstinctAskMeter.ts

## .reason

- `term=instinct.ask._.choice.reason.md`
