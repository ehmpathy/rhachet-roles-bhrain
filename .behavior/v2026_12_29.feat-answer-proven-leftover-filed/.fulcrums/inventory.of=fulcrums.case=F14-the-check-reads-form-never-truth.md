---
rework: clean
revoke: two-way
disputes: enroll-impl-arch-defects/i002/nitpick.2; enroll-impl-behavior-intent/i002/nitpick.6; enroll-impl-arch-defects/i003/nitpick.2; enroll-impl-arch-defects/i004/nitpick.5; enroll-impl-behavior-intent/i004/nitpick.5; enroll-impl-behavior-intent/i004/nitpick.6
confidence: 88%
verdict: upheld by the shepherd, S006
---
# F14 — the check reads that an answer is there, never that it is true

- **the fork**: compare a cascade's `from:` and a fulcrum's `disputes:` with the concern at hand, and record the proof's hash and its cascade in the ledger · or read only that each is there and fits its form
- **taken, and why**: only that. the brief sets the bound: "the command reads that each question has an answer, never whether it is true". the next reviewer reads the `.taken`, and the council the fulcrum, so what a machine passes by is still read
- **rework, and why**: clean: each is one more comparison, over keys the docs already have
- **revoke, and why**: two-way: a stricter check can be added later; no file written today would be malformed by it
- **confidence, and why it is not higher**: 88%. one `CL` named by two concerns would pass both. a driver who does so has still written why it can wait, once

| the point | why it stays |
|---|---|
| `from:` is not compared | one cascade may answer two concerns that share a cause; to refuse it would ask for a twin file |
| `disputes:` is not compared | one fulcrum may back many disputes, and its author names them as they are found |
| the ledger has no repair mode | the `.taken` says it, under the concern: `- later: .cascades/CL001-….md`, or no such line. a severity is in the ledger because the tally counts by it; no count reads the repair |
| the proof is read once | a doc edited after is in git, beside its answer |
| a cascade deleted after it was named is not missed | the same: its deletion is in git, beside the answer that names it. a driver who means to drop one has a word for it: `task: dropped. <why>` |
| the halt prints `disputes:` as its author wrote it | it tells a human which fulcrum to open, and the fulcrum is what they rule on. the ledger already decides whether it is listed |
| a cascade with no `repo:` passes, and the halt prints `?` | the `?` is the word to the human that it is not said yet, while the cascade still waits. it bars neither the answer nor the round, since where it is sent is the shipgate's question |
| a section never titled reads as one left open | the refusal names the title to write: "answer each under `## blocker.3`" |
| the older refusal asks for the three lines under every concern | it cannot know which will be disputed; a dispute that has them in the `.taken` too loses naught |

## the proof

- reachable: yes. a driver can name a cascade written for another concern
- rational: no. of the answers on this route's ledger, none does
- relevant: no. the promise is "each question has an answer, and what is put off has a file"
- baseless: no. the brief, `getOneConcessionRefusal.ts`, and `asProofGapRefusal.ts` were read
- orphaned: no. none, a bound chosen on purpose leaves no work
