---
rework: clean
revoke: two-way
disputes: enroll-impl-arch-defects/i002/nitpick.1; enroll-impl-behavior-intent/i004/nitpick.9
confidence: 95%
verdict: upheld by the shepherd, S006
---
# F13 — the snapshot skill and the timestamp hook ride along

- **the fork**: `snapshots.from-ci-log` and the `.husky` hook go in pulls of their own · or they stay in this one, named in its description
- **taken, and why**: they stay. the shepherd ruled it: the skill stays, and the description says why it is there (S004). the hook refuses any commit without its two files, so a pull with no hook could not be made at all
- **rework, and why**: clean: each is its own set of files, so either can be parted from the rest
- **revoke, and why**: two-way: the skill is for this repo alone, and is published to no consumer
- **confidence, and why it is not higher**: 95%. two pulls would read plainer; the cost is one more review of what is already read

## the proof

- reachable: yes. a reader of the pull meets both
- rational: yes. both are there, and named under "also in this pull"
- relevant: no. the shepherd's word is "it is not part of either issue, and the commander should not meet it by surprise. it stays"
- baseless: no. S004 was read, and the description of the pull
- orphaned: no. none, what is uncommitted in the tree is left out of each commit by `--unstaged ignore`
