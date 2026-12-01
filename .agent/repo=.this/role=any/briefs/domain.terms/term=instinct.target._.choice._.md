# domain.term: instinct.target

term.chosen   = target
term.flag     = `--to <slug>` (the word the cli takes for it: `to` is the flag, `target` is the noun, as `--as` is to `state`)
term.kind     = noun
term.boundary = instinct
term.synonyms.forbidden:
- --slug       # names the field, not what the act aims at
- --only       # implies an exclusion list
- --which      # in use by git.pull.comment for a pr number

## .what

the one instinct a `set` aims at: `rhx instinct.of --role skeptic set --as enabled --to
question-assumptions`. absent, the set aims at every entry of the role.

## .refs

- src/domain.operations/instinct/setInstinctOfToggle.ts   # asInstinctSlugsOfCall
- src/contract/cli/instinct.of.ts

## .reason

- `term=instinct.target._.choice.reason.md`
