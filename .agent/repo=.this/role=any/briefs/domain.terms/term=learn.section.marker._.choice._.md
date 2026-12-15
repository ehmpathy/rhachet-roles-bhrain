# domain.term: learn.section.marker

term.chosen   = marker
term.kind     = noun
term.boundary = learn.section   # the identity line of one section
term.synonyms.forbidden:
- tag
- id
- anchor

## .what

a **learn.section.marker** is the html comment that opens a section:
`<!-- learn.via.<skill>:<slug or walk id>:<8-hex digest> -->`. the digest comes from the open
instant, so one record yields one marker and a retry finds the section it already wrote.

## .refs

- src/domain.operations/learn/isLearnSectionMarkerPresent.ts
- src/domain.operations/learn/reflect/asReflectionSectionMarker.ts
- src/domain.operations/learn/walk/asWalkSectionMarker.ts

## .reason

- `term=learn.section.marker._.choice.reason.md`
