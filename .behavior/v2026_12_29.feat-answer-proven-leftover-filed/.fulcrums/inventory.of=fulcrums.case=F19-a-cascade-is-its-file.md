---
rework: clean
revoke: two-way
disputes: enroll-impl-arch-defects/i004/nitpick.3
confidence: 85%
verdict: upheld by the shepherd, S008
---
# F19 — a cascade and a fulcrum are files a human writes, with no domain object yet

- **the fork**: declare `RouteCascade` and `RouteFulcrum` in `domain.objects/Driver/`, with one parse each · or read each file where it is asked for, as now
- **taken, and why**: as now. the contract others build against is the head of the file, and the briefs declare it: `rule.always.itemize-the-cascades` and `rule.always.itemize-the-fulcrums-you-best-guess`. no code here writes or sends one, so an object would have no lifecycle; and one operation turns the files of cascades into records, which every caller asks
- **rework, and why**: clean: a cascade already has one read (`getAllCascades`), and each fulcrum key has one parse or is a plain string. an object would move them, and change no output
- **revoke, and why**: two-way: neither type leaves this package
- **confidence, and why it is not higher**: 85%. the shipgate will write `task:` back into a cascade. were that code built here, a cascade would have a lifecycle, and the object would be owed

## the proof

- reachable: yes. the halt's formatter takes its type from `getAllCascades.ts`
- rational: no. the shipgate that builds on the shape is another repo's part (bhuild #876), and what it is handed is the file
- relevant: no. the promise is what a driver and a sponsor see, and neither sees where a type is declared
- baseless: no. `getAllCascades.ts`, `getAllDisputesUnsure.ts`, `getOneDisputeRefusal.ts`, and both briefs were read
- orphaned: no. none, the object is owed by whichever part gives a cascade its lifecycle, and that part will meet the need itself
