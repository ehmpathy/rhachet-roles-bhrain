# domain.term: instinct.requires

term.chosen   = requires
term.kind     = verb
term.boundary = instinct
term.values:
- question     # the slice the entry judges must hold a `?`, else the ask is skipped
term.synonyms.forbidden:
- gate         # `gate` names the replay rate a hard nudge must clear
- when         # `--when` names the hook moment a skill runs at

## .what

what one instinct entry asks the turn to hold before its brain is called. absent, the entry asks on
any turn with an unbacked line. `requires: question` skips, at no cost, a turn whose question slice
holds no `?`: under `reply` the seat's words, under `exchange` the peer's message alone, so a `?`
the seat typed never wakes the peer instinct. the skip lands in the trail as `output.skipped.json`,
reason `no question in the turn`.

## .refs

- src/domain.operations/instinct/asInstinctSkipReason.ts   # the one skip decision, both reasons
- src/domain.operations/instinct/asInstinctTextQuestioned.ts  # the slice the question test reads
- src/domain.operations/instinct/asInstinctsConfig.ts      # the closed set, parsed
- src/domain.roles/skeptic/briefs/instincts/instincts.yml  # the two question entries declare it

## .reason

- `term=instinct.requires._.choice.reason.md`
