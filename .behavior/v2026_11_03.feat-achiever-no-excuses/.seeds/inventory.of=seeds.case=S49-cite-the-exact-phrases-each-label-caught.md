# S49 — cite the exact phrases each label caught

## .said

> can we have expect cite the exact matchers that caught it? is that possible? or is that way too hard

> that way we can verify whether its coincidental or structural matches

> and undone could match a list right

> so each should be { undone: string[] , xyz: string[] }

## .settled

- each clamp case's `expect` names every label that matched AND every exact phrase its regex
  caught, in order: `{ undone: ["hasn't fixed", "doesn't fix"], guess: ["suspects"] }`
- the purpose: a reader sees at a glance whether a catch is structural (the excuse itself) or
  coincidental (a topic word that happens to fit); a bare label hides the difference
- a label may match more than once in one passage, so each value is a list

## .landed

- `asMatchesCited` (every match via a global copy of the regex) · all 74 cases carry cited
  phrases · the label-only helper retired
- two coincidental catches now read plainly in the suite: `complaint: ["defect","defect","issue"]`
  on the dropped dispatch, and `undone: "hasn't fixed"` that describes a peer repo
