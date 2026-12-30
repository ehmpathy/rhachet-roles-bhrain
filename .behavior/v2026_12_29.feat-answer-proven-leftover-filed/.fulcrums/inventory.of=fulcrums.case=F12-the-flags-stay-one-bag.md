---
rework: clean
revoke: two-way
disputes: enroll-impl-arch-defects/i002/blocker.5
confidence: 92%
verdict: upheld by the shepherd, S006
---
# F12 — the flags of an answer stay one bag here

- **the fork**: parse `--as`, `--why`, `--severity`, `--repair` into one union at the cli, and drop the guards · or add `--repair` beside its peers, with a guard of the same form
- **taken, and why**: beside its peers. the bag, three of its four guards, and the two layers that check a stray flag were there before this pull. each guard's text is recorded, and tests read it. to turn them into a union rewrites the contract of `--severity` and `--why`, which neither issue asks for
- **rework, and why**: clean: the union can be drawn later over the same four flags
- **revoke, and why**: two-way: it is inside the command; the flags a driver types are the same
- **confidence, and why it is not higher**: 92%. the union is the better form, and this pull did add a fourth key to the bag

## the proof

- reachable: no. a wrong pair never gets past the command: each is refused by a guard before any read, and each guard has a test
- relevant: no. the promise is what an answer must prove; #957 asks for the `--repair` flag, never for a new form of its peers
- baseless: no. the guards were read in `setStoneAsConcernAbsorbed.ts`, and in the same file on main
- orphaned: no. none, a better form with no defect behind it is no work owed
