---
rework: clean
revoke: two-way
disputes: mech-decode-friction/i001/blocker.1, .3, .5, .6, .7, .9, .11, .12, .13, .14, .15
confidence: 95%
verdict: upheld by the shepherd, S006
---
# F09 — a named transformer keeps its own regex

- **the fork**: split each named transformer into smaller named ones, until none has a regex · or leave the regex in the transformer that names it
- **taken, and why**: leave it. the rule forbids decode logic **in an orchestrator**, and says where it goes instead: "extract to named transformer". these are those transformers

| concern | the operation | what it is |
|---|---|---|
| .1 | `asRevokeDeclared`, `isNoneWithWhy` | two named transformers at the foot of the file; the orchestrator above calls them by name |
| .3, .14 | `asCascadePathOfText`, `asCascadeKind` | a path out of prose, and a kind out of a filename |
| .5 | `asProofGapRefusal` | answers in, a refusal out; each of its three scans has its line of intent above it |
| .6 | `asConcernSection` | a section out of a doc |
| .7 | `asProofAnswer`, `asWhyWritten` | an answer out of a line |
| .9 | `formatRouteDriveNeedsApproval` | a render; its two bits of column math are named `asWidth` and `asLine` |
| .11 | `asDocWithHead`, `asHeadValue` | a head out of a doc |
| .12 | `asLineValue` | a value out of a line |
| .13 | `asRouteDocPaths` | a path in, its places in order out |
| .15 | `asFulcrumConfidence` | a percent out of a word |

- one part of .1 was so: the list of absent keys was built in the orchestrator. it is repaired, under blocker.4
- **rework, and why**: clean: to split one later touches one file
- **revoke, and why**: two-way: no word a driver writes or reads would change
- **confidence, and why**: 95%. both rules say "in orchestrators" in their claim and in their enforcement, and the reviewer grants the grain on .3, .5, and .7. the doubt left is the architect's note, which speaks of "any logic"

## the proof

- reachable: yes. a reader of any of these files meets its regex or its few lines of logic
- rational: yes. each such line is there today
- relevant: no. the rule is "orchestrators must not contain logic that requires mental simulation", and no one of these is an orchestrator: none reads a file, and none composes a flow. the two in .1 sit beside one, and are called by name
- baseless: no. both rules were read whole, and each operation named above was opened
- orphaned: no. .cascades/CR001-decode-friction-rule-names-its-bound.md
