# rule.forbid.lazy-review-deferrals

> **a review concern is never set aside because it is "not important right now". it is repaired now,
> repaired later with its file, or disputed. each is proven where it is explained
> (`rule.always.prove-each-disposition`, driver), and there is no fourth.**

## .the three doors, and the wall

| outcome | when it applies | the driver runs |
|---|---|---|
| **repair now** — the default | it is reachable, rational, and relevant | `--as conceded --with <r> --about <c>`, then repair, then re-arrive |
| **repair later** | the same, and the deferral is not hazardous, not pointless, and not bothersome | write its `.cascades/CL…`, then `--as conceded … --repair later` |
| **dispute** | one of the first three fails: it is not real, or not ours | write its fulcrum, then `--as disputed … --why <fulcrum>` |
| 🔴 **"later, it's minor"** | — | 🔴 **forbidden.** it answers none of the questions, and it leaves no file |

⇒ a real concern whose repair is large is **put off, never disputed**. a dispute says the concern is
not real, or not ours; to park real work on one hides it.

## .why

- a deferral because it is unimportant is **invisible debt**: no owner, no file, no return date.
  *"minor"* is the word under which a real lesson is quietly dropped
- reviews encode production lessons (`research.selfreview-effectiveness`). a lesson dropped as
  *"minor"* recurs
- measured 2026-08-30, this repo's radio had **41 open / 0 claimed**: every item small when it was
  seen, deferred by someone who could have done it

## .the bar for later

the three questions decide it, and size alone does not:

- **pointless** — you can already write the exact repair, so to explain it is more work than to do it
- **bothersome** — this change made the part, the test, or the name you would put off
- **hazardous** — a user meets the defect while it waits

any `yes` → repair it now. *"some extra work"* and *"its own pr"* answer none of the three.

## .the driver's duty

- meet every concern with one of the three doors, **this round**
- never write *"will address later"*, *"out of scope for now"*, or *"minor"* with no cascade behind it

## .the reviewer's duty

- do **not** accept *"later"* or *"minor"* as an answer. a deferral with no `CL`, or one whose three
  `no` are untrue, is a blocker (`rule.require.grade-each-disposition`, reviewer)

## .the test

> **for this concern, which of the three doors did the driver walk, and is its proof true?**

blocker: a concern deferred as *"not important now"* · one left silently unanswered across a round ·
a deferral with no `CL`, or with a `yes` among its three · real work parked on a dispute · a reviewer
that accepts *"later"* as an answer.
false positive: a concern repaired this round · one put off with a `CL` whose three `no` are true · a
dispute that names which of the three fails.

⇒ see also: `rule.always.prove-each-disposition` · `rule.always.itemize-the-cascades` ·
`rule.always.fix-forward-under-scouts-honor` · `rule.forbid.unanswered-exits-from-a-blocker` (driver)
· `rule.forbid.suppression-of-undeclared-concerns` (repo=.this) ·
`term=route.guard.review.absorption.proof._.choice._.md`.
