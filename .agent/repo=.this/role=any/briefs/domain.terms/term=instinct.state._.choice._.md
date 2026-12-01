# domain.term: instinct.state

term.chosen   = state
term.kind     = adj (the value) · noun (the record)
term.boundary = instinct
term.values:
- enabled      # it asks at each stop
- disabled     # it is skipped, at no cost
term.synonyms.forbidden:
- on / off     # `learn.terms.hook.toggle` speaks `enable` / `disable`; one pair per repo
- active       # read as "now in progress"
- opt-in       # names the default, never the state

## .what

whether one instinct of a role asks at each stop. set by `rhx instinct.of --role <role> set --as
enabled | disabled`, one via `--to <slug>` or all; read by `get`. it lives in `.meter/instinct.of.json`,
local to the clone and gitignored. an absent entry reads `disabled`.

## .refs

- src/domain.operations/instinct/getOneInstinctsState.ts
- src/domain.operations/instinct/setInstinctOfToggle.ts

## .reason

- `term=instinct.state._.choice.reason.md`
