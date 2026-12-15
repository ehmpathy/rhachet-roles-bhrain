# domain.term: learn.section

term.chosen   = section
term.kind     = noun
term.boundary = learn   # shared by reflect and walk
term.synonyms.forbidden:
- entry
- block
- chunk

## .what

a **learn.section** is the markdown a closed reflection or walk appends to its `.md` file: a
separator, a marker line, then the record rendered as prose. one close yields one section, and
`setLearnSectionOnce` appends it at most once.

## .refs

- src/domain.operations/learn/setLearnSectionOnce.ts
- src/domain.operations/learn/asLearnSectionSeparator.ts
- src/domain.operations/learn/asLearnSectionOutcomeText.ts
- src/domain.operations/learn/reflect/asReflectionSection.ts
- src/domain.operations/learn/walk/asWalkSection.ts

## .reason

- `term=learn.section._.choice.reason.md`
