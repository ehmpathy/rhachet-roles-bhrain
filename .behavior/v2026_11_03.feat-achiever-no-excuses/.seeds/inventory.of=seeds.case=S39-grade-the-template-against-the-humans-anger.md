# S39 — grade the template against the human's anger

## .said

> so, in the nheuron transcripts, i said 'abdication' or some profanity or 'why the [placeholder] not' or 'go do it' or 'do it' or 'responsibility' or 'feigned incompetence' and patterns like that whenever i was mad. can you search for those patterns and then cross with our excuses.of.abdication and see if we catch each scenario already?

## .settled

- the human's angry reply is ground truth: the turn before it is a scenario the template should catch
- markers: abdication, profanity, "why the [placeholder] not", "go do it", "do it", "responsibility", "feigned incompetence", and kin
- the cross reports, per flagged turn, which labels caught it, and lists the turns none caught

## .landed

- `reflect.on.patterns --then-human '<regex>'` (repeatable): a human prompt that matches flags the turn before it; the report adds a `replies` section (caught per label, uncaught turns with their last words and the reply)
