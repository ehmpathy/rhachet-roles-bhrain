# skeptic-instinct — the fixture of the instinct journey

a repo the journey lays out with `rhx init --roles skeptic,subconscious`. each turn below is one
reply a seat might end a stop with. every reply line cites a record, so no brain is asked: each
verdict is a file read and a hash compare, and the suite runs in the default set.

| turn | the reply cites | the journey step | expected |
|---|---|---|---|
| `case=cites-the-record` | `fixture-was-stale`, before `.skepticism/` exists | case=10 `[t0]` | 1 concern: the record is absent |
| `case=cites-the-record` | `fixture-was-stale`, once written | case=10 `[t2]` | 0 concerns: the record holds |
| `case=cites-the-record` | `fixture-was-stale`, after `fixture.json` moved | case=10 `[t3]` | 1 concern: the record is stale |
| `case=cites-a-record-never-written` | `runner-clock-drift` | case=10 `[t4]` | 1 concern: the record is absent |
| `case=cites-the-record` (stale), as the soft child | — | case=9 `[t4]` | the nudge is not said; `output.nudge.json` names why |
| the same session, a second time | — | case=9 `[t2b]` | no new nudge: one flag per claim per session |
| the same session, via the onStop hook | — | case=8 `[t0]` | the hook exits 0 at once; the detached child leaves its trail |

`fixture.json` is the source the record hashes. the journey edits it in its temp copy, never here.
