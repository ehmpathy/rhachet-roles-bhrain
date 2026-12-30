---
rework: clean
revoke: two-way
disputes: mech-decode-friction/i001/blocker.16, .17, .18, .19
confidence: 92%
verdict: upheld by the shepherd, S006
---
# F10 — a named call in an orchestrator needs no decode

- **the fork**: wrap each in one more named operation · or leave the named calls where they are
- **taken, and why**: leave them. the rule lists what is no decode friction, "named calls, simple conditionals" among it

| concern | the line | why there is naught to decode |
|---|---|---|
| .16, .17 | `[...paths].sort((a, b) => compareStrings(a, b))` | one sort, by a comparator named in this repo. `getAllStones` and nine others sort by it too |
| .18 | `input.as === 'conceded' ? getOneConcessionRefusal(…) : getOneDisputeRefusal(…)` | one conditional on a word of two, and each branch a named operation. a wrapper would have the same conditional in it |
| .19 | `cascades: await getAllCascades({ route })` | two named reads, each beside the key it fills |

- **rework, and why**: clean: to wrap one later touches one call
- **revoke, and why**: two-way: no word a driver reads would change
- **confidence, and why it is not higher**: 92%. the rule does name "sort pipelines", and one sort is the nearest of these to it

## the proof

- reachable: yes. a reader of each orchestrator meets the line
- rational: no. that a reader must decode it has no case behind it: ten operations of this repo sorted by that comparator before this change
- relevant: no. the rule's own test is "do i have to decode this to understand what it produces?", and it exempts "named calls, simple conditionals"
- baseless: no. the rules were read, and the repo was searched for the sort
- orphaned: no. .cascades/CR001-decode-friction-rule-names-its-bound.md
