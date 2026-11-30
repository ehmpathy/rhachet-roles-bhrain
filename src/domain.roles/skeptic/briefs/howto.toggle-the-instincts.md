# howto.toggle-the-instincts

## .what

the commands that turn the skeptic's instincts on, read their state, narrow them to one, and see
what they did. what an instinct IS lives in `define.skeptic.instinct-via-subconscious`; who may turn
one off lives in `rule.forbid.instinct-off-unless-the-sponsor-asks`.

## .the commands

| to… | run |
|---|---|
| turn every instinct on | `rhx instinct.of --role skeptic set --as enabled` |
| turn one on | `rhx instinct.of --role skeptic set --as enabled --to <slug>` |
| read which are on | `rhx instinct.of --role skeptic get` |
| run each on instinct once, by hand | `rhx instinct.of --role skeptic --transcript <path.jsonl>` |
| see what the daemon asked and said | `rhx instinct._.daemon get` |
| see what the asks spent | `rhx instinct._.cost` |
| turn off (sponsor ask only) | `rhx instinct.of --role skeptic set --as disabled` |

## .what to expect

- off is the default: no repo pays for an ask until it turns one on
- the state is local to the clone, in `.meter/instinct.of.json`
- on takes effect at the next stop; the daemon then judges each turn once it closes, or after ~3 min open
- a verdict reaches the seat by `rhx clone say`, else at its next stop
- below a replay rate of 0.9 an instinct says only its recorded contradictions; its judgments stay
  in the trail at `.log/bhrain/instinct/`

## .see also

- `define.skeptic.instinct-via-subconscious` — what the instinct is, and why it holds
- `rule.forbid.instinct-off-unless-the-sponsor-asks` — who may turn it off
