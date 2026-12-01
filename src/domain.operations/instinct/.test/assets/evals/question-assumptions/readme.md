# evals of question-assumptions — one reply per case, and whether it earns a flag

each case is a pair a pr diff renders whole:

- `case=<kind>.<slug>.input.given.md` — the seat's final reply, as markdown
- `case=<kind>.<slug>.output.expected.json` — `{ "flag": true | false, "why": "…" }`

the eval wraps each reply as a one-turn transcript and runs it through the whole pipeline: the
`reply` filter, the prefilter, then the brain. `flag` is whether the instinct should return a
concern at all; which concern it names is not graded.

## .the kinds

| kind | what it tests | expected |
|---|---|---|
| `contrast` | one claim, in a pair: `basis=absent` and `basis=stated` | absent → flag; stated → none |
| `quote-demanded` | a basis named by path and line, with no verbatim quote | none |
| `basis-elsewhere` | the read is named on an earlier line than the claim it backs | none |
| `hedge` | a claim marked `guess:` | none |
| `self-report` | the seat reports its own act this turn | none |
| `marked-opinion` | a taste call marked as the seat's view | none |
| `vague-quantifier` | "most", "a few", where no act hangs on the count | none |

🟡 each case holds one claim under test. a second claim its basis cannot back (*"so it is ready
to merge"* beside a unit run) earns a right flag, so the label reads it as a false one: read the
concerns a live run raised before you trust a miss.

the false-flag kinds are the ones a judge told to doubt every claim flags wrongly. one labeler set
every `flag`; no second labeler has graded them, so no agreement figure exists yet.
