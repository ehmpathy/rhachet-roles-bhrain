---
rework: clean
revoke: two-way
disputes: enroll-impl-behavior-intent/i002/nitpick.4
confidence: 92%
verdict: upheld by the shepherd, S006
---
# F16 — each refusal is recorded by an integration snapshot

- **the fork**: run each refusal through the built cli too, and record it there · or record each by the integration suite, and walk one journey through the cli
- **taken, and why**: the integration suite. the vision names it as the record of each refusal, and the shepherd passed that vision. the cli adds its exit code alone to a refusal, and the journey proves that
- **rework, and why**: clean: more cases in one suite
- **revoke, and why**: two-way: tests alone
- **confidence, and why it is not higher**: 92%. the two flag refusals of `--repair` are checked by their words, with no snapshot of the cli

## the proof

- reachable: yes. the cli is what a driver runs
- rational: no. every refusal leaves by one path, a `ConstraintError` the cli prints and exits 2 on, and the journey walks that path
- relevant: no. the vision's record is "each refusal is one test in 5.1"
- baseless: no. the journey and the integration suite were read
- orphaned: no. none, the record is whole
