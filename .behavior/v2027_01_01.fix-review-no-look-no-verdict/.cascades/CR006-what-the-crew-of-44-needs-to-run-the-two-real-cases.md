---
from: self
repo: ehmpathy/rhachet-brains-openrouter
task: null
---
# what is owed

🟡 this text will be public, and what is sent cannot be taken back. it names no private fact.

a comment on ehmpathy/rhachet-brains-openrouter#44, for the crew that builds the thought promise. the body below is the comment, whole.

---

🐢 what you need from ehmpathy/rhachet-roles-bhrain#973, to run the two real reviews

## the rig

- `rhx bench.review-look.js`, at `.agent/repo=.this/role=any/skills/bench.review-look.js` as it stood at commit `0e3a0c9a` of ehmpathy/rhachet-roles-bhrain (the file left the branch after; read it there with `rhx git.repo.get lines --in ehmpathy/rhachet-roles-bhrain --ref 0e3a0c9a --paths '.agent/repo=.this/role=any/skills/bench.review-look.js'`)
- key: `rhx keyrack unlock --owner ehmpath --env test`; the rig reads `OPENROUTER_API_KEY` from it
- it re-sends the prompt a review logged, straight to the router, and writes one jsonl line per run (host, thought tokens, output tokens, blockers, cost)

## the targets

- the two real cases are case9 and case10 of `skill.review.promise.lanes.acceptance.test.ts` in ehmpathy/rhachet-roles-bhuild, branch `beav/feat-vision-promise-and-not-ours`; the four clean ones are its cases 3, 5, 6, 8
- the rules they read: `.agent/repo=bhuild/role=behaver/briefs/practices/behavior.vision/` on that branch. fetch them into `.temp/fixtures/rules/` with `rhx git.repo.get files --in ehmpathy/rhachet-roles-bhuild --ref beav/feat-vision-promise-and-not-ours`
- build them: `rhx bench.review-look.js --fixtures` (one temp repo per case, each run once through the review lane, as the test builds it)
- replay them: `rhx bench.review-look.js --replay-fixtures --arms base --runs 10 --out .temp/probe.look/plain.jsonl`; add `--host <name>` to pin one host, or leave it off for the plain route
- read them: `rhx bench.review-look.js --summary .temp/probe.look/plain.jsonl`

## the numbers, by host (brain deepseek v4.1 flash)

| host | how it was reached | thought | real cases caught | clean cases clean |
|---|---|---|---|---|
| PrimaLabs `-1214` | pinned | 0 in 180 of 180 runs (effort asked and not) | 11 of 20, at its best arm | 40 of 40 |
| Wafer, thought switched off by hand | pinned | 0 | 11 of 20 | 37 of 40 |
| Together (a few asks met BaseTen, Cohere, CoreWeave) | free, by throughput sort | 1,299 to 8,138 mean | 20 of 20, in each of two batches | 40 of 40, and 39 of 40 |

- 🟡 these runs carried the answer field this pull has now dropped, so they are a floor for the hosts that did not think, not a plain-schema figure. the plain-schema figure on the host that missed is the 17 and 19 output-token bare verdicts of the bhuild ci runs, and on hosts that think 19 of 20 and 20 of 20 (issue #972)
- the host that thinks caught both real cases 10 of 10 in each batch; the two that did not think missed about half
- on `-1214`, PrimaLabs sometimes thinks: of the plain asks pinned to it, some reported thought above 0. the fault is a host that reports 0, not a host name
- raw runs are local to that box (`.temp/probe.look/*.jsonl`); the rig regenerates them

## a tiny ask

not measured here. the issue asks for it, and the rig can run it: a fixture of one short ask, on the same hosts.
