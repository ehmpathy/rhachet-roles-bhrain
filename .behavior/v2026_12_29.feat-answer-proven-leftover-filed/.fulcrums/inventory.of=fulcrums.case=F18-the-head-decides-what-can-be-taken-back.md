---
rework: clean
revoke: two-way
disputes: enroll-impl-behavior-intent/i004/nitpick.7
confidence: 92%
verdict: upheld by the shepherd, S008
---
# F18 — where the head says `revoke: two-way`, a `reckless: yes` in the body is not read

- **the fork**: refuse a dispute whose head says two-way and whose body says `- reckless: yes.` · or let the head alone decide
- **taken, and why**: the head alone. joint J3 has it so: `one-way` = `reckless: yes`, and only a fulcrum with no `revoke` is asked in its body. one question, answered once. to read both would need a third refusal, for the two that disagree
- **rework, and why**: clean: one more read of a line the body already has
- **revoke, and why**: two-way: no fulcrum on disk would be malformed by a stricter read
- **confidence, and why it is not higher**: 92%. the reviewer has a point: a driver who writes both was unsure, and unsure is meant to read as one-way

## the proof

- reachable: yes. a driver can write both, and proof case3 [t1.1] does
- rational: no. a head with a `revoke` is never asked the question, so no refusal prompts the line. of this route's fulcrums, none has it
- relevant: no. the vision itemizes it as chosen: "the head decides; the body line is not read". the reviewer calls it "by design", and asks for no change
- baseless: no. J3, `getOneDisputeRefusal.ts`, and the dispute table of the vision were read
- orphaned: no. none, the head was chosen as the one place on purpose
