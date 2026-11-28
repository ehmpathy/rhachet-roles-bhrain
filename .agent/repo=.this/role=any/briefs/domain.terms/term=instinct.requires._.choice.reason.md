# domain.term.choice.reason: instinct.requires

## .etymology

**requires** — the entry states a precondition on the turn, in the voice of the entry: *this
instinct requires a question*. the value names what must be present, so a second value (a claim of
fact, a proposal) would read the same way.

| word | why rejected |
|---|---|
| `gate` | already the replay gate a hard nudge clears (`asInstinctNudgeEffective`); one word, one sense |
| `when` | `--when hook.onStop` names the hook moment; a second sense would overload it |
| `only-if` | a compound that reads as a filter on output, where this skips the input |

## .evidence

- the vision's prefilter row: a reply with no `?` never reaches `question-questions-of-self`, and a
  peer message with no `?` never reaches `question-questions-of-peer` (`1.vision.yield.md:433`)
- the test reads the question slice, never the prefiltered lines, so a question beside a
  `read: … · open: …` line still counts (`asInstinctSkipReason.test.ts`, 5 cases)
- the slice follows the filter (`asInstinctTextQuestioned.test.ts`, 4 cases): `exchange` reads the
  peer message alone, since the vision fires the peer instinct only when the peer asked
- clamps: `stepInstinct.integration.test.ts [case1][t1]`, a turn with an unbacked claim and no `?`,
  skipped with no brain; `[case1b]`, the seat asks and the peer did not, skipped under `exchange`
  (red when the gate read the whole exchange, green after)

## .disputes

none.
