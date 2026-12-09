# rule.require.excuse-examples-in-the-abdication-caselist

> **every example of an excuse a human hands you lands as a row in the abdication caselist, with the labels it must hit and the nudge each prints. the row is the proof the check catches it. a new acceptance case, or a claim, does not stand in for the row.**

the caselist is `TEST_CASES` in `src/domain.roles/achiever/templates/excuses.of.abdication.integration.test.ts`. each row is data:

```ts
{
  description: 'harvest: <the shape of the excuse>',
  given: { text: '<the words, verbatim>', voice: 'clone' },
  expect: {
    <label>: { catch: ['<the exact phrase the regex caught>'], nudge: '<the entry cure>' },
  },
}
```

the suite reads each row through the real template. a label the text should hit and the regex misses turns the row red; a clean text owes `expect: {}`.

## .the move, when an example arrives

1. add a row. `given.text` is the example verbatim, so the case fails for the reason the human saw
2. write `expect` as the labels the excuse **should** hit, one per distinct excuse in the text, never the labels the regex happens to hit today
3. run the file, scoped: `rhx git.repo.test --what integration --mode apply --scope path://excuses.of.abdication`
4. a red row is a miss in the template. widen the closest label's regex (one arm, one class, low false-hit), then rerun to green
5. pair each new arm with a clean row that must stay unmatched

## .the cues

| when… | then… |
|---|---|
| a human pastes an agent reply and asks if the check would catch it | the answer is a row and a run, never an argument from the regexes |
| you reach for an acceptance case, or a hand-read of the regexes | 🔴 the caselist is the home; it grades the template with no build |
| you reword the example to dodge the gerund or term hook | keep it verbatim and retry the same write: the excuse under test is the one place the word belongs |
| a row expects only what passes today | it grades the template against itself; expect what the excuse should hit |
| you cannot say where the examples live | here. the file above |

## .what this rule does not govern

the acceptance suite `blackbox/achiever.resilience.onStop.acceptance.test.ts` proves the stop hook holds, exits 2, and prints the refusal tree. it does not grade the regexes, and an excuse text gains no case there.

blocker: an excuse example the human handed over that has no caselist row · a row whose `given.text` was reworded away from the example · a row whose `expect` records the current catch rather than the owed one.

⇒ see also: `howto.tune-the-excuse-detectors` (the loop that finds new examples) · `rule.forbid.maintainer-briefs-in-a-role-brief-set` (why this brief sits in `.this`).
