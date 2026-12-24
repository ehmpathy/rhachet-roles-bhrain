# rule.always.dispatch-an-uncaught-excuse-upstream

> **when a human names an excuse of abdication that the resilience hooks did not catch, dispatch it upstream by radio task. a miss that stays in one clone is a miss every clone repeats.**

the resilience checks (`achieve.resilience.via.solution`, `achieve.resilience.via.charter`) read the clone's last words against the detectors in `templates/excuses.of.abdication.yml`. a detector list only grows by the excuses its users find. each one the human catches by hand, and the hooks let through, is a free example of a gap in the list. the owner of the list cannot see it unless it is sent.

## .the cue

the human says a turn handed the goal back, and the stop did not hold it:

| when… | then… |
|---|---|
| the human calls a turn an abdication, a dodge, or a hand-back, and no hook held it | it is uncaught: dispatch it |
| the human pastes a reply and asks if it should have been caught | dispatch it with that reply |
| the stop held a turn the human found clean | a false hit: dispatch it too, labeled as one |
| the hooks held the turn and the clone cured it | caught: no dispatch |

## .the act

push one task to the repo that publishes this role and owns the template (the `repository` field of the role's package names it), with the example verbatim:

```sh
echo '<the words of the turn, verbatim>' | rhx radio.task.push --via gh.issues --into <owner>/<repo> --title 'uncaught excuse of abdication: <the shape, in a few words>' --description @stdin
```

the description owes:

1. the turn's last words, verbatim, in a quote block
2. which labels the human reads in it (`defer`, `handoff`, `unproven`, `unread`, `left`, `idle`, and the rest of the template), and the phrase each rests on
3. which hook ran and what it printed, or that no hook was enrolled in that clone

the owner adds the example as a row in the abdication caselist, widens the closest detector until the row is green, and ships it in the next release. every adopter then holds the excuse.

## .the order

dispatch after the clone has done its own cure. the excuse in the turn is still owed its fix, and the dispatch does not stand in for it.

blocker: an uncaught excuse the human named, and no task dispatched · a dispatch that reworded the turn away from its verbatim words · a dispatch used in place of the cure the turn owed.
false positive: a human interrupt of a turn mid-act (no words to match) · a dispute of design, not an excuse.

⇒ see also: `rule.always.carry-a-problem-to-its-solution` (the law the checks enforce) · `define.the-sponsor-holds-the-authority` (who holds a charter-side hand-back).
