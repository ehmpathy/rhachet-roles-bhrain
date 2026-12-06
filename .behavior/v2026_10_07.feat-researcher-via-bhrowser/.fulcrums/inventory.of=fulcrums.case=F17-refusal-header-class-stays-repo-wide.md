# F17 — `init.research` refusals head `ConstraintError`; the shared renderer stays

## .the fork

a 5.3 lane reads two classes in the `init.research` refusals — `✋ ConstraintError` from the cli's
own checks, `✋ BadRequestError` from domain refusals — and three hint shapes, and asks for
`ConstraintError` and one `fix:` shape throughout.

- **A** re-head every refusal repo-wide: upgrade helpful-errors, change the shared renderer
- **B** give `init.research` its own renderer, so all its refusals read one shape; leave the
  shared renderer that `review` and `review.by` use

## .taken — B, and why

`asResearchRefusalText` renders every `init.research` refusal as `✋ ConstraintError:`, a
`fix:` line, and one command per line — the cli's own checks and the domain refusals alike. the
domain refusals declare `fix` and `run` in their metadata. the shared `asConstraintRefusalText`
stays `✋ BadRequestError`: seven snapshots across `review`, `review.by`, and the review timeout
pin it, and this repo's helpful-errors 1.5.3 exports no `ConstraintError` class, so the
repo-wide re-head is a dependency upgrade plus a three-surface ripple. that fails CLEAN
(`rule.always.fix-forward-under-scouts-honor`). the dream
`v2026_10_12.fix.refusal-headers-qualify-as-constraint-error` holds the repo-wide shape.

## .rework — dirty

the repo-wide half: one dependency upgrade, the shared renderer, and the review / review.by /
review timeout snapshots.

## .confidence — 75%, and why low

the domain still throws `BadRequestError` and the research renderer re-heads it; a council may
prefer the class thrown to match the header shown, which waits on the upgrade.

## .verdict

open — for the council.
