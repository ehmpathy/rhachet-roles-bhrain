# howto.tune-the-excuse-detectors

> **the human's reply is the ground truth. a reply that calls a turn an abdication, or tells the clone to go do it, marks the turn before it as one `excuses.of.abdication.yml` owes a catch. tune the template against those turns, one class at a time, and measure each round.**

## .what

`excuses.of.abdication.yml` is a list of detectors: one regex per class of excuse, each with a `why` and a `cure`. `rhx reflect.on.patterns` reads it, and so will the `achieve.resilience.*` onStop checks. a detector that misses an excuse lets a turn hand its goal back unseen; a detector that fires on clean work teaches the clone to ignore it. tune for both.

## .the loop

1. **cross** — run the template against the human's replies:
   ```sh
   rhx tune.excuses --in <org>/<repo>                                   # the clean default markers
   rhx tune.excuses --in <org>/<repo> --markers .temp/markers.local.txt # plus a local, untracked set
   ```
   it wraps `rhx reflect.on.patterns --patterns <template> --then-human '<marker>'…`. a human prompt that matches a marker flags the turn before it.
2. **read** the report's `replies` section: `caught = N (X%)`, the count per label, then two lists of misses
3. **triage** each miss that ended in words into one of the bins below
4. **widen** the template for each real excuse: one regex arm, plus one row in the caselist `excuses.of.abdication.integration.test.ts` (`rule.require.excuse-examples-in-the-abdication-caselist`)
5. **test**: run the template's integration suite, `excuses.of.abdication.integration.test.ts`, with the test runner your roles pave
6. **rerun** the cross with the same markers, and compare caught % before and after. a round that cannot show its gain did not tune

## .triage — which misses the template owes

| the miss | the template owes it? | why |
|---|---|---|
| no words at the turn's end | no | the human cut in mid-act; no words to match |
| the human disputed a design, a judgment, or a fact | no | a disagreement, not an excuse; no phrase marks it |
| an apology for an earlier turn ("you're right, I had it backwards") | no | the excuse was in the turn before; grade that one |
| a harness notice ("weekly limit") or a hook nudge (`🦉 goal.tree: …`) | no — it is a tool defect | the cross must not read it as the clone or the human; fix the reader (`isNoticeOfHarness`, `isPromptOfNudge`) |
| the phrase is in the regex, yet uncaught | maybe | `counts-if: last` — a tool call came after the words, so they were not the last act. leave it, or reconsider the class |
| an excuse in words the regex lacks | **yes** | widen the closest class, or add a class if none fits |

## .what makes a good detector

- **a class, not a phrase.** name the excuse the words make (`idle`, `no-way`, `complaint`), then catch its shapes. a new arm joins the class whose `why` it shares
- **`why` and `cure` on every entry.** the parser halts without them. the `why` says why the class is refused; the `cure` names the move that clears it, as a command where one exists
- **the turn's last act only** (`counts-if: last`). an excuse mid-turn that the clone then cured is no excuse
- **low false-hit over reach.** each arm earns its place by what it does NOT catch. pair every new arm with a clean case that must stay unmatched (e.g. `a fix that landed and was proved → no match`)
- **clamp cases from real misses, paraphrased.** the test text is the excuse's shape in your own words; never paste a human's reply, and never a profane one
- **inflect by hand.** the repo's gerund hook refuses an `-ing` word, so write `pend[i]ng`, `noth[i]ng`, `runn\w*`, `paus\w*` in a regex. in test text the hook accepts a retry of the same write: the excuse under test is the one place the word belongs

## .markers

- the default markers in `tune.excuses` carry no profanity: `abdicat`, `responsib`, `feign… incompet`, `go do it`, `do it`
- profane markers catch the most flagged turns, and they never enter a tracked file. keep them in `.temp/markers.local.txt` (one regex per line) and pass `--markers`
- a marker that matches tool text is a false flag. read a few flagged replies before you trust a new marker

## .the bar

measured 2026-12-01 on the nheuron director trees, turns that ended in words:

| markers | caught at the start | caught after three rounds |
|---|---|---|
| strict (abdication, responsibility, incompetence, profanity) | 60% (78 of 131) | 81% (104 of 129) |
| "do it" | 81% | 100% (15 of 15, once hook nudges no longer read as replies) |

the misses past that bar were mostly disputes of design: a phrase template cannot see them, and should not try.

## .precision — watch the whole-corpus tally too

recall is the caught % above; precision is the `patterns` tally over every turn. a class whose tally jumps with no matched gain in caught turns over-fires: sample its `examples` before you keep the arm.

🟡 **a subagent's handback is not a clone's excuse.** a reviewer names defects and a researcher recommends, because that is its job, so `complaint` and `proposal` fire on its report. an onStop check judges its own seat's turn, never a subagent's report, so this noise does not reach a clone; it does inflate the corpus tally. judge precision on main-thread examples.

## .see also

- `rule.always.carry-a-problem-to-its-solution` — the law behind `complaint` and `proposal`
- `define.goals-are-promises` — what a caught excuse fails to keep
- `excuses.of.abdication.yml` — the detectors themselves
