---
rework: clean
revoke: two-way
---
# F001 — the look-first answer is the cure; `effort` is measured, not shipped by default

## .the fork

- **A, look-first**: the answer schema opens with `look`, one line per rule (each names the target parts it checked), ahead of `done` / `blockers` / `nitpicks`. any host, thinker or not, must write its look before its verdict
- **B, effort**: every review ask sends an `effort`, so only hosts that declare thought support may serve
- **A + B**: both

## .taken — A, with B measured beside it in execution

- A works on the host that failed. a bare host writes what the schema asks, in field order
- B's host filter excludes no one: on 2027-01-01, 39 of 39 listed endpoints of the flash lines declare thought support (30 of 30 on `deepseek-v4.1-flash`, 9 of 9 on `deepseek-v4-flash`, per openrouter's public endpoint list for each brain). so B can help only if a sent level makes a listed host think, which is unmeasured
- A is brain-agnostic: every supplier honors a schema. B needs `effort` in rhachet's types (rhachet#595, absent from 1.56.0) and a supplier that reads it
- B narrows the host set, which moves cost and time, and it owes the prime poke the same `effort`, or the poke warms a host the review may never reach
- ⇒ the least cure is A. execution runs case9 and case10 ×10 under A alone; if A misses the 9-of-10 bar, B is added and measured on cost and time

## .measured — 2027-01-01, PrimaLabs via `provider: { only }`, `deepseek/deepseek-v4.1-flash-1214`, 25-rule rubric, ten runs an arm

tool: `rhx bench.review-look.js` (repo-local instrument, no probe ships; `--summary <jsonl>` prints the tables). raw runs: `.temp/probe.look/owes.jsonl`, `clean.jsonl`. thought tokens were 0 in every run of every arm.

**8 real defect cases**: logged review prompts whose own reviewer found concerns (bhuild #875's targets are not in this repo). ten runs a case an arm, base three. "named" = the answer names a blocker or a nitpick.

| arm | runs | named a concern | bare "0" | look of 1+ lines | look of 3+ lines |
|---|---|---|---|---|---|
| base | 24 | 3 (12%) | 21 | — | — |
| B (`effort: low`) | 80 | 5 (6%) | 75 | n/a | n/a |
| A (look-first) | 80 | 12 (15%) | 68 | 71 | 33 |
| G (A + the guard's one re-ask) | 80 | 16 (20%) | 61 | 76 | 52 |

- G asked again in 38 of 80 runs. 17 of 80 answered lookless twice, which malfunction the lane, so they are never approved. 3 of 80 were cut off at 32,000 output tokens (the output-limit class)
- the bare class is gone from the approvals: base approved 21 of 24 with no look; G approved none with no look. 44 of 80 G runs approved WITH a look and no concern named
- B changed naught: `effort` is ignored by this host (thought 0), and B's 6% sits under the base's 12% within the noise
- A alone leaves 7 of 10 answers at 0 or 1 look line; the guard's re-ask lifts 3+ look lines from 33 of 80 to 52 of 80

**clean target** (a one-line correct file swapped into the same prompt), ten runs an arm:

| arm | named a concern | bare "0" | look of 3+ lines |
|---|---|---|---|
| A | 0 | 10 | 8 |
| B | 0 | 10 | n/a |
| G | 0 | 9 approved + 1 lookless twice | 9 |

- no arm invented a fault in 30 runs. one G run malfunctioned the lane on a clean target (lookless twice): the price of the guard, a re-arrive away, and never an approval or a false blocker

**the bar, stated plainly**: the guard is proven (no lookless approval in 80 runs; the clean cases stay clean). the catch rate is not: on these real defect cases the host names a concern in 20% of G runs, and blocks a further 21% as lookless twice, so 41% of runs are not approved, against the done bar's 9 of 10. a host that looks and still reads a defect as "0 blockers" is a capability limit of the host, not of the look. whether a host that looks catches bhuild's case9 and case10 on its own needs those targets.

- ⇒ A is the cure for the lookless approval, B adds no effect, so B is not shipped. the catch bar on PrimaLabs is not met, and the report says so
- the ci brain version: the tier `openrouter/deepseek/flash` on `rhachet-brains-openrouter@0.2.0`, read as the deepseek v4.1 flash line; the measured slug is a dated build of it

## .verdict — the effort is out (S003)

PrimaLabs lists the effort parameter and does not think (thought 0 in all 180 runs), and the effort arm breaks clean cases (gE: malfunction 10 of 10 on c3 and c8). the look stays.

## .hosts today — one ask of each host of the brain, no effort (2027-01-01, case9, answer shape of main)

| answered with thought | hosts (thought tokens) |
|---|---|
| 0 | none |
| over 1,100 | Crusoe 1,121 · Together 6,048 · Relace 1,818 · Modal 1,896 · Fireworks 2,158 · Wafer 1,853 · CoreWeave 1,703 · Reka 1,955 · InferenceNet 2,319 · BaseTen 2,502 · Parasail 2,728 · DigitalOcean 3,019 · DeepInfra 3,252 · Cohere 3,391 · River 3,541 · PrimeIntellect 7,021 |
| refused (404, the slug's privacy guardrail excludes them) | alibaba · google-vertex · siliconflow |

every host the slug of a review lane may reach thinks by default and named the blocker of case9. the defect is not live today on this brain; PrimaLabs, which gave 17 and 19 tokens, is off the endpoint list.

## .two versions of one tier — a box and ci may review by different ones

PrimaLabs serves the dated ids `deepseek/deepseek-v4.1-flash-1214` and `-1017`, and not the undated `deepseek/deepseek-v4.1-flash`, so the list of hosts above (undated) never named it. ci met PrimaLabs in its run of that day with 18 tokens, while a box that reads the undated list met 16 hosts that all think. one tier, two versions, and the fault showed on one alone. on `-1214` PrimaLabs sometimes thinks (thought above 0), so the defect is not constant within a version. the whole-path measure ran on `-1214`, PrimaLabs pinned: arm D caught 10 of 10 on case9 and case10, 40 of 40 clean runs clean (5.1 yield).

the package `rhachet-brains-openrouter@0.2.0` reports no served version: `output.supply` carries the provider, the generation id, the floor walk (each hop's endpoint tag) and the choice. the run record names the provider and the generation id, and the generation id names the served version on openrouter's side.

## .a note — the stand-in, Wafer with thought turned off, in the rig alone (kept; the real host is above)

the thought switch (`enabled: false`, the body key of openrouter for thought) is sent from `bench.review-look.js` by hand; no product code sends it. on Wafer it gives thought 0 and a bare 18-token verdict: in 10 runs of the answer shape of main (5 each of case9 and case10) it named no blocker (0 of 10; two nitpicks on case10). that is PrimaLabs' defect, so Wafer stands in, on the first candidate.

## .rework — clean

a schema field and one ask parameter; neither hardens a caller.

## .revoke — two-way

no release notice, no public term. a later change may drop or add either.

## .confidence — 80% that A is the right cure; the catch bar is unmet on this host

a bare host writes a look in 76 of 80 guarded runs. whether the look turns a missed defect into a caught one is a host capability: 20% named a concern, and the rest approved with a look or blocked as lookless.

## .where

`src/domain.operations/review/schemaOfReviewOutput.ts` · `getOneReviewAnswerOfBrain.ts` · `prime/poke/setOnePrefixPoke.ts` (only under B)
