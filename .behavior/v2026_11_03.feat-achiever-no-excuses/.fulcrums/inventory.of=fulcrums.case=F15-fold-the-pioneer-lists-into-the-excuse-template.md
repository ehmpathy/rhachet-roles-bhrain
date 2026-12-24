# F15 — fold the pioneer's LEFT and HANDUP lists into the excuse template

## .the fork

- (a) port the pioneer check with its own inline lists (UNSOLVED, LEFT, HANDUP, CAUSED)
- (b) fold LEFT and HANDUP into `excuses.of.abdication.yml`; the checks read the template;
  CAUSED stays out
- (c) leave the lists behind

## .taken: (b)

- one list, read by the reflection (`rhx reflect.on.patterns`) and by both onStop checks once
  they land. a shape tuned against the human's replies tightens every reader at once
- LEFT lands as a new `left` entry: work the clone saw and did not do (has yet to, left for
  later, until the next turn, on my plate)
- HANDUP widens `handoff`: an actor plus a verb (the commander merges, a human signs), a seat
  named as the human's (your terminal, your sign-in), waits on you, is yours
- UNSOLVED already lives in `undone`, `unproven`, `guess`, `complaint`
- CAUSED is out: a harm the clone caused is a separate law (own the harm), not an excuse shape

## .the clamp

- each new shape has a match case and a near-miss case in
  `excuses.of.abdication.integration.test.ts` (62 cases, green)
- the near-miss that bit: "if you approve, I ship it next turn" matched `handoff` as well as
  `defer`. a lookbehind leaves a conditional (if, once, until, when) to `defer`

## .rework: clean

entries in a yaml file and cases beside it; a later split of an entry is a local edit

## .risk: none

a regex list read over local transcripts; no credential, no prod write

## .confidence: 85%

- the lists are read from the pioneer source and each shape is clamped
- below 93%: precision on the new shapes is measured only on the clamp cases, not yet on a full
  cross of the director trees

## .where

- `src/domain.roles/achiever/templates/excuses.of.abdication.yml` — `left`, `handoff`
- source: the pioneer `collaborator.unsolved.check` (F12 `.where`)
