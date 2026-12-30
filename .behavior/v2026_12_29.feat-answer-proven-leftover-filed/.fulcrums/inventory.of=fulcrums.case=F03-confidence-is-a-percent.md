---
rework: clean
revoke: two-way
---
# F03 — `confidence` parses only as `NN%`, 0..100

- **the fork**: accept `70%` alone · or also `70` and `0.7`
- **taken, and why**: `NN%` alone. J2 says a percent, and names #803's 0..1 number as the shape that does not fit. one form to write and to read; bhuild #876 reads the same key
- **rework, and why**: clean on the branch: one transformer
- **revoke, and why**: two-way. the narrow form was taken, and to widen it later breaks no fulcrum written before. the wide form would have been the one-way call: to narrow it later would refuse what it once let through
- **confidence, and why it is low**: 80%. strict refusal may cost drivers a retry. the refusal prints the form
- **where**: 1.vision.yield.md, `.open questions`
- **verdict**: ruled by the shepherd, 2026-12-29 (S003): a percent, by J2