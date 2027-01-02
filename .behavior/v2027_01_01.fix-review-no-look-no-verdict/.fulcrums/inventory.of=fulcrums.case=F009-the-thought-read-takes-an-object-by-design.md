---
rework: clean
revoke: two-way
disputes: arch-opport-decomposition/i001/nitpick.4
confidence: 75%
verdict: null
---

# F009 — `asReviewThoughtOfAnswer` takes `answer: object`, read by shape

## .the fork

the transformer reads a runtime-only field that rhachet's type does not declare. its input type is `object`.

- **A, taken**: `answer: object`, a walk by shape with a runtime guard at each level
- **B**: an inline structural type of the path, with every level optional

## .taken — A, since

- **reachable: yes.** the signature shows no path
- **rational: no.** the one caller passes the brain's answer whole; the path is named in the function's `.why`, beside `asReviewRunSupplyOfAnswer`, which reads its own runtime-only field the same way
- **relevant: no.** no promise of this change rests on the type: an inline type of optional levels would say the same walk twice (in the type, then in the guard), and a type that claims a shape the supplier does not declare would read as a contract
- baseless: no. read `asReviewThoughtOfAnswer.ts` and `asReviewRunSupplyOfAnswer.ts`: both read a runtime-only field of the answer by shape
- reckless: no. a wrong path reads `null`, and the record says `host does not tell`
- orphaned: no. `none, a peer operation reads the same way, and a rename of the supplier's field breaks the unit case at once`

## .rework — clean

## .revoke — two-way

## .confidence — 75%, since

taste on how to declare a walk by shape; a type that matches the peer operation is the alternative.

## .where

`asReviewThoughtOfAnswer.ts` · `asReviewRunSupplyOfAnswer.ts` (the precedent)
