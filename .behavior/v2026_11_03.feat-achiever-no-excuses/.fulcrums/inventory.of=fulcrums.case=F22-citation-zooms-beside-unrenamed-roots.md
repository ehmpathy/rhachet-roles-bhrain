# F22 — citation zooms beside unrenamed roots

## .the fork

each philosophy brief gained a citation zoom. the librarian's `rule.require.summary-at-the-cluster-root`
says a split subject marks its root `$subject._.md`. two paths:

- **A.** rename each root to `define.$x._.md` (drops the `kind=philosophy` marker, or stacks it
  after `._.`), then add `define.$x.citations.md`
- **B.** keep each root as `define.$x.kind=philosophy.md`, add the peer `define.$x.citations.md`,
  and point each at the other

## .taken, why

B. the roots are cited by stem from the persona, the rule, and each other; a rename ripples through
`boot.yml`, the persona, the rule, and the boot clamp snapshot for no reader gain. the `.citations`
suffix names its root plainly, and each root names its zoom by path in `.see also`.

## .rework

clean: a rename of three roots and their mentions, no caller hardened against the name.

## .confidence

80%. the cluster-root rule leans toward A; the `kind=` marker has no settled place after `._.` in
this repo, which is why B was taken.

## .where

`src/domain.roles/achiever/briefs/define.{achievers-are-solvers,achievers-are-curious,problems-are-opportunities}.*`

## .verdict

open.
