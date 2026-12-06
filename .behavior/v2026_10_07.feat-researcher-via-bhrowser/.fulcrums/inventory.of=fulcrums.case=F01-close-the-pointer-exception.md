# F01 — close the pointer exception

## .the fork

- **A** keep a labelled `websearch` for a pointer when bhrowser cannot serve the query (extant)
- **B** forbid `websearch`/`webfetch` for every use; when bhrowser cannot serve, escalate (wall
  ladder) or halt (supply gap) — never sample an index

## .taken — B, and why

#598.3 asks the role owner to decide. the extant fallback's two triggers were *"unavailable"* and
*"refused"*. this route gives each a better exit: *refused* is a bot wall, which now has the
headful → human ladder (case 3); *unavailable* is a supply gap, which now halts with a fix
(case 5). with both covered, the exception has no honest case left, and it is the one path where a
model summary still enters a probe.

## .rework — clean

one table row and two enforcement lines in `rule.forbid.websearch-and-webfetch`, plus the peer
rule's `.when search is enough`. no caller hardens against it.

## .confidence — 75%, and why low

the wisher's wish names #598 but not its third item's verdict; the decision is explicitly the role
owner's. an existence probe (*"does this term exist at all?"*) is the one use where a sample might
be fine — B forbids it too.

## .verdict

upheld by the wisher, 2026-10-07 (seed S04): every web read goes through bhrowser.