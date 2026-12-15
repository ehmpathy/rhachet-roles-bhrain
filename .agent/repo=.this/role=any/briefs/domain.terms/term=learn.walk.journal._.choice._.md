# domain.term: learn.walk.journal

term.chosen   = journal
term.kind     = noun
term.boundary = learn.walk   # where closed walks land
term.synonyms.forbidden:
- log
- diary
- notes

## .what

a **learn.walk.journal** is the `.md` file each closed walk appends one section to. its default
is `journal.md` in the walk's cache dir, which git ignores; `close --file <md>` lands a walk in
a tracked file instead.

## .refs

- src/domain.operations/learn/walk/daoWalk.ts
- src/domain.operations/learn/walk/asWalkSection.ts
- src/contract/cli/learn.via.walk.ts (`runClose`, the `journal =` leaf)

## .reason

- `term=learn.walk.journal._.choice.reason.md`
