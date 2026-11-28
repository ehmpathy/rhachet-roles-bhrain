# domain.term: skepticism.record

term.chosen   = record
term.kind     = noun
term.boundary = skepticism
term.synonyms.forbidden:
- receipt      # names a proof of payment
- evidence     # an evidence file is any cited read; a record is this shape
- note         # `.agent/.notes/` already holds archaeology

## .what

one checked claim, written by `rhx skepticism.record set`: the claim, the read behind it, its source
(a file and its sha256, or a command and its exit code), and the date. a reply cites it as
`(record: $slug)`. the instinct's record check reads every citation: absent, unparsed, or stale (the
source gone or changed) is a contradiction, with no brain. it lives in `.skepticism/` of the bound
route, else of the repo.

## .refs

- src/domain.operations/skepticism/SkepticismRecord.ts
- src/domain.operations/skepticism/getAllSkepticismContradictions.ts
- src/contract/cli/skepticism.record.ts

## .reason

- `term=skepticism.record._.choice.reason.md`
