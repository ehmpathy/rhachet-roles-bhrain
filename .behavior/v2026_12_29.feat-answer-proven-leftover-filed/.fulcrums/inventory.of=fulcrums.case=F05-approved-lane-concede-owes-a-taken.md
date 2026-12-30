---
rework: clean
revoke: two-way
---
# F05 — a concede on an approved lane now owes a `.taken`

- **the fork**: every concession reads its three from the `.taken`, approved lane or not · or only a rejected lane's, where R1 already asks for a `.taken`
- **taken, and why**: every concession. #957 asks it of each answer, with no exception for a lane's verdict; and the tally is stone-wide (`setStoneAsConcernAbsorbed.ts:52-55`), so an approved lane's nitpick conceded with no proof is the same reflex concession #953 measured
- **rework, and why**: clean. one condition in one check
- **revoke, and why**: two-way. to relax it later frees drivers and breaks no doc; nobody leans on the refusal
- **confidence, and why it is low**: 85%. it adds a write where none was owed, on the cheapest path a driver has today. the issue's text implies it and never says it. settles it: the sponsor's read, or the first route on the release, where a count of approved-lane concessions shows the cost
- **where**: 1.vision.yield.md, `.what this builds`
- **verdict**: ruled yes by the shepherd, 2026-12-29 (S003): each concession owes its `.taken`, on an approved lane too