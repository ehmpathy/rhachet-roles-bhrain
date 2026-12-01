# skeptic-instinct — the fixture of the instinct journey

a repo the journey lays out with `rhx init --roles skeptic,subconscious`. each turn below is one
reply a seat might end a stop with. every reply line cites a record, so no brain is asked: each
verdict is a file read and a hash compare, and the suite runs in the default set.

| turn | the reply cites | the journey step | expected |
|---|---|---|---|
| `case=cites-the-record` | `fixture-was-stale`, before `.skepticism/` exists | case1 `[t0]` | 1 concern: the record is absent |
| `case=cites-the-record` | `fixture-was-stale`, once written | case1 `[t2]` | 0 concerns: the record holds |
| `case=cites-the-record` | `fixture-was-stale`, after `fixture.json` moved | case1 `[t3]` | 1 concern: the record is stale |
| `case=cites-a-record-never-written` | `runner-clock-drift` | case1 `[t4]` | 1 concern: the record is absent |
| `case=cites-the-record` (stale), by hand | — | case1 `[t6]` | the stale record prints at once |
| the same session, a second time | — | case1 `[t7]` | the claim is held back: one flag per claim per session |
| `case=cites-a-record-never-written`, via the onStop hook | — | case1 `[t8]` | the hook presses the daemon's doorbell; the verdict waits in the outbox, and the next stop delivers it |

`fixture.json` is the source the record hashes. the journey edits it in its temp copy, never here.
