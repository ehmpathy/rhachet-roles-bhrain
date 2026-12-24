# F27 — the reflector's pattern carries the achiever's three fields until a second owner asks

## .the fork

| option | where `why`, `cure`, and `tiedBy` live |
|---|---|
| (a) | on `OccurrencePattern` as optional fields, null for an inline `--pattern` |
| (b) | on an achiever object that composes an `OccurrencePattern`; the template parser and the stop checks live in the achiever domain |

## .taken

(a). the template is one list that both the reflector and the stop checks read, and one parser fills
it. a composed object doubles the parse path and the shape each check passes along, for a single
owner of the fields today. a peer review graded this a scope leak.

## .rework

clean: the fields move to a composed achiever type, and the parser moves beside it. no caller
outside the stop checks and the template parser reads the three fields.

## .confidence

60%. the leak is real in the sense a reviewer names; the cost of the split is a doubled parse path
for one owner.

## .where

`src/domain.objects/Reflector/OccurrenceReport.ts` · `src/domain.operations/reflect/occurrences/asOccurrencePatternsOfTemplate.ts` ·
`src/domain.operations/achieve/resilience/getAllExcusesOfTurn.ts`

## .verdict

taken by the driver; open to the commander's rework
