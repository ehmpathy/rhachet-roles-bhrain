# F002 · daemon tick of a few seconds

- **the fork:** (a) a poll tick of a few seconds that stats each session record · (b) the ehmpathy 60 s tick · (c) a file watch (inotify) with no poll
- **taken:** (a). (b) is too slow for a wake after stop; (c) is not portable and still needs a poll for the lease and idle exit
- **rework:** clean — one constant
- **confidence:** 85% — cost of a stat per session per tick is unmeasured
- **where:** `1.vision.yield.md` open question 2
- **verdict:** awaited
