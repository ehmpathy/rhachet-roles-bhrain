# F03 — how the new rules group into briefs

## .the fork

- **A** one brief per seed issue
- **B** one brief per numbered rule in #524 (eight briefs, plus three more)
- **C** group by the moment each fires, so each brief is one cue cluster

## .taken — C, and why

#524 itself calls its taxonomy *"a guess at how they group"* and splits 2–4 (browser conduct)
from 5–8 (any-source conduct). C follows that split and adds the #598 / bhuild#324 moments:

| brief | fires when | absorbs |
|---|---|---|
| `rule.require.headful-browser-for-web-search` | the browser is started | #598.1 |
| `rule.always.escalate-bot-walls-headful-then-human` | a page answers with a wall | bhuild#324 |
| `rule.always.enumerate-before-an-absence-claim` | an absence is about to be written | #524.1 · #598.2 |
| `rule.forbid.render-artifacts-as-facts` | a value is about to be cited off a page | #524.2 · .3 · .4 |
| `rule.always.settle-or-drop-the-headline` | a derived claim is about to headline | #524.5 · .6 · .7 · .8 |
| `….example=vendor-price-compare.md` | — (ref) | the #524 worked case, ejected |

headful and escalation stay two briefs: one fires at start, one at a wall, and an overlapped cue
is a second net, never a duplicate (`rule.require.a-cue-is-not-a-claim`).

## .rework — clean

renames and merges among new files; no extant caller cites them yet.

## .confidence — 70%, and why low

the names are coined, and `settle-or-drop-the-headline` groups four rules whose angles differ
(units, disconfirm, hedge, magnitude). a reviewer may want two briefs there.

## .verdict

upheld by the wisher, 2026-10-08 (seed S08): separate briefs, each narrow, each with the cue that triggers it.