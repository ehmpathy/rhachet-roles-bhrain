# domain.term.choice.reason: learn.section.marker

## .etymology

the line marks where a section begins and which record wrote it. a reader of the rendered
markdown never sees it; a re-run greps for it. that is a marker's job: a place found by search.

rejected alternatives:

- `tag` — claimed by the walk's learn items (`prevent:` / `protect:` tags)
- `id` — a marker holds an id and a digest; it is the line, not the identity
- `anchor` — implies an html link target, which the comment is not

## .disputes

### dispute: marker  —  raised 2026-12-11  —  status: RESOLVED (two senses, each qualified)
- raised.by  = peer review, 5.3 verification, repo-rules lane
- claim      = `marker` names both this html line and the `.open` file beside a live
  reflection, so it is overloaded
- counter    = the two are distinct concepts at distinct boundaries: this one is a line inside a
  `.md` section; the other is an empty file in the learner cache
- resolution = qualify each: `learn.section.marker` here, `learn.reflection.marker` for the
  `.open` file (`rule.require.boundary-qualified-terms`)

## .evidence

- `asReflectionSectionMarker` keys on slug + open instant; `asWalkSectionMarker` on walk id +
  open instant. their unit tests pin the `[0-9a-f]{8}` shape and the absence of a time of day
- `isLearnSectionMarkerPresent` checks for a line that starts with the marker

## .invariants

- one record, one marker: the same input always yields the same line
- a reused slug at a new open instant yields a new marker, so it never reads as landed
- the marker carries no time of day
