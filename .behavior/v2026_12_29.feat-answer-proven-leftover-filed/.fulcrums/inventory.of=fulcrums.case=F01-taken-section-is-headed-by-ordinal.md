---
rework: clean
revoke: two-way
---
# F01 — a `.taken` section is found by `## blocker.N`

- **the fork**: find the answers of a concern by the title `## blocker.N` (the `--about` ordinal) · or by any title that names the concern in prose
- **taken, and why**: the ordinal. #957's own example uses `## blocker.1`, and `--about` already speaks it, so one token joins the command to the doc
- **rework, and why**: clean. the parse is one transformer; a looser match is a swap
- **revoke, and why**: two-way. the format is read only by this command, before any release
- **confidence, and why it is low**: 85%. extant `.taken` files are prose and seldom titled so; drivers must learn the title. the refusal names it, which teaches it at the moment. settles it: the first real route on the release
- **where**: 1.vision.yield.md, `.open questions`
