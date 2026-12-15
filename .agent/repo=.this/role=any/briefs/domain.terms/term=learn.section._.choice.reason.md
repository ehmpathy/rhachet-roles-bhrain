# domain.term.choice.reason: learn.section

## .etymology

a markdown file is read as a sequence of sections, each under its own header. the close output
is one such unit in a file that holds many, so it takes the word the file format already uses.

rejected alternatives:

- `entry` — implies a row in a log; a section is free prose under a header
- `block` — collides with the Stop hook's block (a held stop)
- `chunk` — names a size, not a unit of sense

## .disputes

none raised yet.

## .evidence

- `asReflectionSection` and `asWalkSection` each render one closed record as markdown
- `setLearnSectionOnce` appends it, then reads it back; `asLearnSectionOutcomeText` reports
  `section appended, read back` or `section already there, naught written`

## .invariants

- one closed reflection or walk yields at most one section in its file
- a section opens with its `learn.section.marker`, which is how a retry finds it
