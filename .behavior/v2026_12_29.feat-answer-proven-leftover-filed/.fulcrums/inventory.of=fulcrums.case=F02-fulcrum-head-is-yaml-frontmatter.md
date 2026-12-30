---
rework: clean
revoke: two-way
---
# F02 — a fulcrum head is yaml frontmatter

- **the fork**: the head is yaml frontmatter between `---` lines · or `key: value` lines anywhere at the top
- **taken, and why**: frontmatter. J1 and J2 both draw it so, and a cascade uses the same shape, so one parser reads both
- **rework, and why**: clean. one parser
- **revoke, and why**: two-way. internal parse, unreleased
- **confidence, and why it is low**: 90%. J2 draws the shape but does not name the syntax. a fulcrum written before #956 has no head; it is read from its body lines, so it is never refused for that alone
- **where**: 1.vision.yield.md, `.open questions`
