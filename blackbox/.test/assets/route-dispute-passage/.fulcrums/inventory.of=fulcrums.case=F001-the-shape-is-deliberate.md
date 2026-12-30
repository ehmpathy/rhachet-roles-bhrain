---
rework: clean
revoke: two-way
disputes: lane/i001/blocker.1
confidence: 80%
verdict: null
---

# F001 — the shape is deliberate

- reachable: yes. the shape is exported, so any caller can read it
- rational: no. one caller reads it, and it has read it right since it shipped
- relevant: yes. the stone promises a shape its caller can read
- baseless: no. read src/feature.ts, and its one caller
- orphaned: no. none, the shape stays as it is

## the fork

the reviewer reads the exported shape as wrong. the alternative it implies would
couple the caller to an internal detail.

## taken, and why

kept the extant shape. the coupled read the alternative introduces costs more than the
tidiness it buys, and the rework is clean if the council rules otherwise.

## what would settle it

a second caller that needs the alternative shape.
