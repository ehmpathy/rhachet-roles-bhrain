# domain.term.choice.reason: learn.walk

## .etymology

the promoted lesson is *take a walk on a long run*; the skill is `learn.via.walk`. a walk is the
human act of a step away to see the whole; the record takes the lesson's own word.

rejected alternatives:

- `break` / `pause` — name a stop of work, not a structured look at it; a walk produces stops
  and a capture
- `retrospective` — names a ceremony after work ends; a walk happens mid-run

## .disputes

none raised yet.

## .evidence

- the lesson brief `rule.always.take-a-walk-on-a-long-run` (bhrain/role=learner)
- `Walk.ts` — `stops`, `stalls`, `lastPromptedAt`, `captured`, `closedAt`
- scenario: a run passes its cadence → the Stop hook opens a walk → one stop per turn → close
  captures into the journal

## .invariants

- one stop lands per turn while the walk hooks are on
- an open walk is owed, never due again; it re-arms only after a full interval and a fresh idle
