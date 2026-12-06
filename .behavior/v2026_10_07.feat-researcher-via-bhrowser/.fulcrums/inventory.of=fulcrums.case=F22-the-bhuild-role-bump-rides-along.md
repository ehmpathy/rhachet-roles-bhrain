# F22 — the `rhachet-roles-bhuild` bump rides along in this tree

## .the fork

`package.json` takes `rhachet-roles-bhuild` from `0.21.37` to `0.23.1`, a devDependency the wish
does not name. a test-intent lane flags it as out of scope.

- **A** split the bump into a change of its own
- **B** keep it here

## .taken — B, and why

it is routine role-package churn: this route's own guards and behaver briefs run on the bhuild
role, and the tree adopts a bhuild seed (`ehmpathy/rhachet-roles-bhuild#324`). every suite passes
on it — the full acceptance `4105 passed, 0 failed`. a split moves a working devDependency into a
second PR for no change in risk.

## .rework — clean

revert two lines of `package.json` and the lockfile entry, if the council wants it apart.

## .confidence — 85%, and why not higher

no stone asked for the bump, and a narrow read of scope would rather see it apart.

## .verdict

open — for the council.
