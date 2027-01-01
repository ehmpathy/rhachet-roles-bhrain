---
rework: clean
revoke: two-way
disputes: enroll-impl-behavior-intent/i005/nitpick.3
confidence: 70%
verdict: null
---

# F015 — a recoverable retry prints `💥 MalfunctionError:` on stderr

## .the fork

each retry prints the malfunction header, once per partition, and a 0-thought host prints it on every run.

- **A, taken**: the header stays, with the tail `one retry`
- **B**: print a softer header for a retry that recovers

## .taken — A, since

- **reachable: yes.** a 0-thought host prints it on every lane
- **rational: no.** a header is noise only to a reader who skips the tail; the retry line of an output-limit cut prints the same header and tail, and a driver reads both as one shape (`rule.require.qualified-error-headers` names no third class)
- **relevant: no.** `rule.require.qualified-error-headers` owns the header; a third opener for a recovered fault would break the one vocabulary
- baseless: no. read `asBilledAskRetryLine.ts`: both retry lines share one tail
- reckless: no. a wrong header is a line on stderr
- orphaned: no. `none, the shape is shared with the output-limit retry`

## .rework — clean

## .revoke — two-way

## .confidence — 70%, since

a run with many partitions prints many lines; the cost of that noise was not measured.

## .where

`asBilledAskRetryLine.ts`
