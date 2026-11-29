# F001 · machine state shape is a one-way cross-version contract

- **the fork:** (a) a `schema` field per record, a newer daemon reads every older schema it shipped with · (b) a newer daemon wipes older state on steal and re-reads from transcripts · (c) a single frozen shape, never changed
- **taken:** (a). a steal goes only up, so only newer-reads-older must hold; (b) loses outboxes (unsaid flags); (c) freezes the design on its first draft
- **rework:** dirty — once a release writes records, every later daemon must read them
- **confidence:** 80% — the one-way claim rests on the steal rule; if a downgrade must ever work, (a) needs a second direction
- **where:** `1.vision.yield.md` open question 1
- **verdict:** awaited
