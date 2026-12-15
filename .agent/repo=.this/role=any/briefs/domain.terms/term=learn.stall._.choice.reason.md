# domain.term.choice.reason: learn.stall

## .etymology

a stall is motion that stopped with the work unfinished: the seat came to rest while a record
was owed. the word names the state, not a fault.

rejected alternatives:

- `miss` — implies a target was attempted and failed
- `strike` — implies a penalty; a stall only lifts a block
- `skip` — implies a choice to pass; a stall may be a stuck seat. `skip` keeps its own sense,
  below

## .disputes

### dispute: skip  —  raised 2026-12-11  —  status: RESOLVED (canonical holds; `skip` is a distinct concept, not a synonym)
- raised.by  = peer review, 5.3 verification, repo-rules lane
- claim      = `skip` was listed as a forbidden synonym, yet `isReflectionDepthSkipped` and
  `isReflectionWideSkipped` carry it
- counter    = in those ops `skip` names an out-of-order call: depth n+2 set while n+1 is absent.
  that is a refused act within one turn, never a turn that ended with no record. two concepts,
  so `skip` is no synonym of `stall`
- resolution = `skip` leaves the forbidden list; it stays canonical for an out-of-order record

## .evidence

- `asReflectionsWeighed`: a turn with no record adds one stall; a record resets to 0
- `getOneReflectionUnderStallCap` and `isWalkRearmed` both read the count against `stallsMax`

## .invariants

- stalls is a whole number ≥ 0
- any record in a turn resets stalls to 0
