# domain.term: fulcrum

term.chosen   = fulcrum
term.kind     = noun
term.boundary = route
term.synonyms.forbidden:
- decision-point
- crossroads
- pivot
- judgment-call

## .what
a **fulcrum** is **a call made mid-drive that a human should see, recorded at the moment it is
made.**

it takes the itemization form every occurrence set takes:

```
$route/.fulcrums/inventory.of=fulcrums._.md                 # the SUMMARY — axes, counts, gaps
$route/.fulcrums/inventory.of=fulcrums.case=F00N-$slug.md   # one ENTRY per fulcrum
```

⇒ `case` is an **occurrence axis** — a drive's calls cannot be listed before the drive, so the
positions are declared as they arise (`rule.require.inventory-for-enumerable-concepts`).

## 🔴 .a fulcrum is NOT a fork — a fork is one WAY to earn one

the two words are near enough to collapse, and the collapse loses the broader half:

| | what it is | does it have the other? |
|---|---|---|
| a **fork** | two options in view, one taken | a fork that is best-guessed **always** earns a fulcrum |
| a **fulcrum** | a call the council should see | a fulcrum **often has no fork** — see below |

a call under the **93% confidence floor** earns a fulcrum with no rival in view: you wrote the
claim, it read fine, and the shakiness never became a decision. so `fork` is a **field inside** an
entry (*"the fork"* — option A vs option B, stated fairly), never a second word for the whole.

⇒ **that is why `fork` is not on the forbidden list.** it names a part, and
`rule.forbid.domain-term-synonyms` bans a second word for one concept, not a word for a component.

## .the two triggers

| trigger | catches |
|---|---|
| a **fork** best-guessed mid-drive | a choice you weighed |
| a call under **93% confidence** | the invented claim, the unverified premise, the n=1 generalization — **and the fork too** |

⇒ the floor is the broader trigger. the threshold is the wisher's, set 2026-08-30.

## .the two axes

each entry declares both in its head. they are independent, so neither is read from the other:

| axis | the question | positions |
|---|---|---|
| `rework` | what churn does a change cost? | `clean` · `dirty` |
| `revoke` | once released, can the call be taken back? | `two-way` · `one-way` |

⇒ `rework` picks whether the drive halts; `revoke` picks whether the release does.

## .refs
where the term composes declared contracts:
- src/domain.roles/driver/briefs/rule.always.itemize-the-fulcrums-you-best-guess.md   # the rule
- src/domain.roles/driver/briefs/rule.always.defer-fulcrums-to-last.md                # the WHEN
- src/domain.roles/driver/briefs/howto.navigate-fulcrum-choices.md             # the ladder
- .behavior/*/.fulcrums/inventory.of=fulcrums.case=*.md                               # the artifacts
- src/domain.objects/Driver/PassageReport.ts                                          # the `fulcrum?` field a dispute stores
- src/domain.operations/route/stones/setStoneAsConcernAbsorbed.ts                             # `--why` names a fulcrum a dispute cites
- src/domain.operations/route/guard/review/peer/assertFulcrumPathExists.ts            # resolves that path, and refuses when it points at naught

## .reason
see the ref-level cluster beside this choice:
- `term=route.fulcrum._.choice.reason.md` — etymology, the fork dispute, and the confidence floor
