# domain.term.choice.reason: learn.reflection.depth

## .etymology

the lesson says *seven deep*: depth is the axis it names. each record is one position on that
axis, so the record takes the axis word.

rejected alternatives:

- `why` / `cause` — name the record's first field, not the record; a depth also holds its
  skepticism and its turn
- `level` — claimed by `route.guard.level`, a different concept (a review tier)

## .disputes

### dispute: why, cause  —  raised 2026-12-11  —  status: RESOLVED (canonical holds; both are distinct concepts, not synonyms)
- raised.by  = peer review, 5.3 verification, repo-rules lane
- claim      = `why` and `cause` were listed as forbidden synonyms, yet `--why`,
  `ReflectionDepth.why`, and `asLearnCauseWords` carry them in contracts
- counter    = `why` names a FIELD of a depth (the answer text), never the depth record, which also
  holds its skepticism and turn. `cause` names what that answer points at, the subject
  `asLearnCauseWords` reads words from. neither is the rung on the axis, so neither is a synonym
  of `depth`
- resolution = both leave the forbidden list; `why` stays canonical for the field and its flag,
  `cause` for the content an answer names

## .evidence

- `ReflectionDepth` — `n`, `why`, `skepticized`, `turn`, `at`
- `getAllReflectAnswerRefusals` refuses a depth that repeats its prior or lacks a skepticism

## .invariants

- depths number 1..7, in order, one per turn
- a depth with no skepticism is refused
