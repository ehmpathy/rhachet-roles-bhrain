# trail=mixed — one fixture trail, every grade and every cache cause

each dir below is one ask, named by its slug alone. the integration test copies this trail into a
temp repo's `.log/bhrain/instinct/` and mints each dir name as `genLogDirName` would, from the
minute offset it declares in `ASKS_OF_TRAIL_MIXED`, so no committed name carries a clock.

| ask | day | grade | cache | why |
|---|---|---|---|---|
| `ask-cold` | 1 | metered | 0% · cold | the first ask to send prefix `aaa…` |
| `ask-warm` | 1 | metered | read | 20 min after the cold ask, same prefix |
| `ask-skip` | 1 | refused | — | the prefilter left no text; 1 recorded contradiction |
| `ask-lapsed` | 2 | metered | 0% · lapsed | the last ask with this prefix was past the reach |
| `ask-unknown` | 2 | unknown | — | it reached a brain and left no usage; the test tears its reply in the temp copy, since a torn json here would fail the lint scan |
| `ask-missed` | 2 | metered | 0% · missed | an ask sent this prefix 3 min before, clear inside the 5 min reach, and still no read |
| `scratch` | — | — | — | not a minted name, so the meter skips it |
