---
rework: clean
revoke: two-way
disputes: ergo-friction-hazards/i003/blocker.1
confidence: 97%
verdict: upheld by the shepherd, S007
---
# F17 — a concern that names no defect is disputed, never repaired

- **the fork**: change a test so the concern has a repair to point at · or dispute it
- **taken, and why**: dispute. its own words are "That is fine" and "No test intent weakened", and the line it cites is a constant that names a path. there is naught in it to repair
- **rework, and why**: clean: no code follows from it either way
- **revoke, and why**: two-way: a later round can name a weakened assertion, and it is repaired then
- **confidence, and why it is not higher**: 97%. its last line, "need to check actual weakened assertions", says it did not look. so the diff was read for one, below

| what it cites | what is there |
|---|---|
| `driver.route.exhausted-all-better.acceptance.test.ts:117` | `const FULCRUM_PATH = '.fulcrums/F1-held.md';`, a fixture path |
| the ack of a lane with nitpicks alone | its setup changed, from a concede to a dispute; no assertion of it did |
| case 7 of the halt | a new test. it asserts which names are listed, which are left out, and the whole halt by snapshot |

## the proof

- reachable: no. the diff of every test file against `origin/main` removes no `expect`, `then`, `toContain`, `toMatch`, or `toEqual` line
- baseless: no. the cited line, the ack test, case 7, and that diff were read
- orphaned: no. none, it names no work
