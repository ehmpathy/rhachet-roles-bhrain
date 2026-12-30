---
rework: clean
revoke: two-way
---
# F07 — a doc's head is read by line, never by a yaml parser

- **the fork**: parse the lines between `---` with js-yaml · or read each `key: value` line as words
- **taken, and why**: by line. a driver writes `bothersome: no. the audit reads both: old and new`, and yaml refuses a second colon on a line. a parser that throws on a plain sentence would refuse a sound answer with a message about syntax
- **rework, and why**: clean. one cast, `asDocWithHead`, with one caller shape
- **revoke, and why**: two-way. every head this reads today that is sound yaml reads the same by either
- **confidence, and why it is low**: 85%. bhuild #876 will read the same heads with a reader of its own, and the two could differ on a list or a block value. settles it: #876 reads a head this accepts
- **where**: `src/domain.operations/route/asDocWithHead.ts`
- **verdict**: null
