# domain.term.choice.reason: learn.walk.stop

## .etymology

a walk pauses at points to look; `stop` is the walk's own word for them, and the flag the skill
takes (`--stop <key>`).

rejected alternatives:

- `step` — a walk is all steps; it does not mark where one pauses
- `station` / `checkpoint` — `checkpoint` is a forbidden synonym of `route.stone`

## .disputes

### dispute: stop  —  raised 2026-11-27  —  status: RESOLVED (canonical holds)
- raised.by  = self, at term itemization
- claim      = `stop` overloads the Claude Code `Stop` hook event, read in the same files
- counter    = the boundary qualifies it: `learn.walk.stop` vs the hook event, always cited as
               `Stop hook`; the flag `--stop` already ships in the promoted lesson
- resolution = keep `stop`; cite the hook event as `Stop hook` everywhere

### dispute: step  —  raised 2026-11-27  —  status: RESOLVED (distinct concept)
- raised.by  = peer review, repo-rules lane
- claim      = `asWalkOwedStep` names the owed walk stop `step`, a forbidden synonym of `stop`
- counter    = the owed record may be a stop or the close, and the same frame renders reflect's
               depths and wides; it names "what is owed next", not the station
- resolution = `step` is its own term, `learn.step`; it stays forbidden as a synonym of a
               station. see `term=learn.step._.choice._.md`

## .evidence

- `WalkStop` — `key`, `say`, `turn`, `at`
- `getAllWalkStopRefusals` refuses a stop that repeats a prior one or is too thin

## .invariants

- each stop key lands once per walk
- a stop's key must be one of `WALK_RULES` keys
