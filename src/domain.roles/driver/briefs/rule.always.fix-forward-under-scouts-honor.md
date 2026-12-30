# rule.always.fix-forward-under-scouts-honor

## .what

> **repair now is the default. to repair later is forbidden if it is hazardous, pointless, or
> bothersome.**

and where all three are a `no`, **the deferral is not free**: it owes a file. what it may never be is
a mention that evaporates with the round.

```
see a defect
   ├─ any of the three is yes  →  🔴 REPAIR IT NOW
   └─ three no                 →  later, and it owes a file
      ├─ a route is bound      →  a cascade, in $route/.cascades/
      └─ no route is bound     →  a dream, in .dream/
```

## .why — a deferral costs more than the fix did, and the gap widens

three costs, and each one compounds:

1. **you already paid to understand it.** you are in the file, you have the context, you can see
   why the fix is right. that comprehension is the expensive half, and it is spent either way. to
   defer is to throw it away and buy it again later, at full price
2. **the mention evaporates.** *"we should also fix X"* said mid-round is gone the moment the
   round is. it feels like a record and is not one — which is the exact failure
   `rule.always.archive-the-wishers-words-verbatim` (learner) exists to prevent, one level down
3. **deferrals compound, and a queue is the proof.** on 2026-08-30 this repo's radio queue had
   **41 open, 0 claimed** — a growth-only backlog of work each of which was small when it was
   seen, and each deferred by someone who could have done it

⇒ the asymmetry is the whole argument: **a small fix costs seconds now and a re-derivation later.**

## 🔴 .the three questions, and no other

you see a defect, in a review or on your own. three questions about the **deferral** decide it:

| a deferral is | when |
|---|---|
| **hazardous** | it exposes a behavioral issue |
| **pointless** | to explain and run the followup is more work than to do it now |
| **bothersome** | it needs instant rework: it makes work out of what is still greenfield |

any one is `yes` → repair it now. three `no` → later is all right, and it owes a file
(`rule.always.itemize-the-cascades`).

🟡 **"i was not asked", "out of scope", and "a later stone" are not among the questions.** scope is
the excuse a deferral hides behind. scouts honor is exactly the practice of the fix nobody asked for:
a change that leaves a file worse than it found it satisfied its ask and failed the round.

## .the cues — when → then

| when… | then… |
|---|---|
| you spot a typo, a stale comment, a dead line, a wrong path inside a file you already touched | 🔴 pointless to defer. repair it. the free case, and it has no exceptions |
| you find yourself about to write *"we should also…"*, or *"i'll flag that"* | 🔴 stop. ask the three, this turn |
| the part, the test, or the name is one this change created | bothersome to defer. repair it |
| the fix is real work — a rename across files, a contract change, a migration of code from before this change | likely three `no`. itemize it |
| you are unsure whether it is small | 🔴 it probably is. try it. a fix that turns out large is a revert, and a revert is cheap |
| you reach for a file to defer it into | answer the three first, out loud. the template is a stronger pull than a clause |
| you would dispatch a task to another repo | a deferral with a task id. does the fix belong here, in the diff already open? |
| a round ends with more deferrals than repairs | audit the calls. the default was inverted |

## .the anti-patterns

- **the batch** — five small fixes gathered to do "all at once" at the end. the end does not come,
  and the context that made each one cheap is gone by then
- **the smuggled refactor** — the mirror failure: a large repair that ripples, ridden along as a
  small one. it is either owed now, by one of the three, and said so; or it waits

## .enforcement

blocker: a defect put off with any of the three a `yes`, or not asked · a deferral with no file · a
rippled change smuggled in · the batch (small repairs saved for the end).

## .see also

- `rule.always.prove-each-disposition` (driver) — the same three, for a reviewer's concern:
  `--as conceded --repair now|later`
- `rule.always.itemize-the-cascades` (driver) — the file a deferral owes inside a route
- `rule.always.catch-dreams-for-followups` (driver) — the file it owes where no route is bound
- `rule.prefer.scouts-honor` (ehmpathy/mechanic) — the parent trait; this adds the deferral
  contract the general rule has no place for
- `rule.always.enskill-the-tactics-you-discover` (learner) — the same asymmetry, for a tactic:
  cheap at the moment of use, expensive to reconstruct
