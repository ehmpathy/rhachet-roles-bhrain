---
rework: clean
revoke: two-way
---
# F003 — the second ask rides the same tier, since no filter excludes a host

## .the fork

#972 asks that a lookless answer be "asked again, of another host". the supplier's filter words (`floor`, `speed`, `precision`, `privacy`, `region`, `price.max`, `sort`; readme of `rhachet-brains-openrouter@0.2.0`, lines 189–201) have no word that excludes a named host.

- **A, taken**: ask once more on the same tier; a lookless second answer is a malfunction
- **B**: add a host-exclusion word upstream first, then ask with the served host excluded

## .taken — A, since

- the guard's promise, "never an approval", stays true under A: the second lookless answer blocks
- B is another repo's change (`.cascades/CR001-…`); this route does not wait on it
- under F001's schema, the same host is asked to write its look too, so a retry on it is not hopeless

## .rework — clean

once the upstream word ships, the retry passes the served provider as an exclusion: one argument.

## .revoke — two-way

## .confidence — 80%, since

a price-sorted tier may pick the same bare host twice; then case=4 fires, which is correct but costs a stone a block that another host would have cleared.

## .where

`getOneReviewAnswerOfBrain.ts`; cascade `.cascades/CR001-a-filter-that-excludes-a-served-host.md`
