# domain.term.choice.reason: learn.reflection.wide

## .etymology

the lesson says *seven wide*: breadth is the axis, the symmetric pair of `depth`. the record
takes the axis word, as a depth does (`rule.prefer.symmetric-term-pairs`).

rejected alternatives:

- `fix` — names the record's first field; a wide also holds kind, owner, and turn
- `remedy` / `action` — generic; neither pairs with `depth`

## .disputes

### dispute: fix  —  raised 2026-12-11  —  status: RESOLVED (canonical holds; `fix` is a distinct concept, not a synonym)
- raised.by  = peer review, 5.3 verification, repo-rules lane
- claim      = `fix` was listed as a forbidden synonym, yet `--fix`, `ReflectionWide.fix`, and
  `getAllReflectFixRefusals` carry it in contracts
- counter    = `fix` names a FIELD of a wide (the proposed change, as text), never the wide record,
  which also holds kind, owner, and turn. a part and its whole are two concepts, so `fix` is no
  synonym of `wide`
- resolution = `fix` leaves the forbidden list; it stays canonical for the field, its flag, and the
  refusals that compare fixes

## .evidence

- `ReflectionWide` — `k`, `fix`, `kind`, `owner`, `turn`, `at`
- `getAllReflectFixRefusals` refuses a wide that repeats a prior fix

## .invariants

- wides number 1..7, one per turn
- close requires at least `REFLECT_RULES.solidMin` wides of kind `solid`
