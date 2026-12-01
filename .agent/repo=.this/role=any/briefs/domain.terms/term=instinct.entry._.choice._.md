# domain.term: instinct.entry

term.chosen   = entry
term.kind     = noun
term.boundary = instinct
term.synonyms.forbidden:
- rule         # a rule is a brief the entry names; the entry is the declaration
- config       # the file is the config; an entry is one item in it
- spec         # names no grain

## .what

one declared instinct: an item of a role's `briefs/instincts/instincts.yml`, with its `slug`,
`purpose`, `filter`, `rules`, `refs`, `nudge`, and an optional `replay: { rate }`. `instincts.yml`
is the file a role holds its entries in, and the one place a role declares an instinct.

## .refs

- src/domain.operations/instinct/asInstinctsConfig.ts       # parse + validate each entry
- src/domain.roles/skeptic/briefs/instincts/instincts.yml   # the skeptic's five entries

## .reason

- `term=instinct.entry._.choice.reason.md`
