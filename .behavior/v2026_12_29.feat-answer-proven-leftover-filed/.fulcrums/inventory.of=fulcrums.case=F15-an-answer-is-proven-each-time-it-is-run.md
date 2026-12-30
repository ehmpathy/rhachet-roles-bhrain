---
rework: clean
revoke: two-way
disputes: enroll-impl-behavior-intent/i002/nitpick.2; enroll-impl-arch-defects/i003/nitpick.1
confidence: 85%
verdict: upheld by the shepherd, S006
---
# F15 — an answer is proven each time it is run

- **the fork**: skip the proof where the same answer is on record already · or read the proof first, each time
- **taken, and why**: each time. the ledger does not say whether a repair was put off, so `--repair now` and then `--repair later` read as one answer. to skip would let the second pass with no cascade, which is the leftover #957 is there to catch
- **rework, and why**: clean: one condition ahead of one call
- **revoke, and why**: two-way: a refusal writes naught, so the answer on record stays as it was
- **confidence, and why it is not higher**: 85%. for a concession made before this ships, a re-run was a no-op, and is now refused

## the proof

- reachable: yes. a driver can run an answer twice
- rational: no. the one who meets it ran a command already on record, whose doc has since lost its lines. the answer stays on record, and the refusal prints the lines to write
- relevant: yes. it is the check this change adds
- baseless: no. `setStoneAsConcernAbsorbed.ts` was read: the proof throws ahead of the write, and the write is skipped where the same answer is there
- orphaned: no. none, it is the order meant
