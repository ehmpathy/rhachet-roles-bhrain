# seed S02 — bhrowser is a peer dep

## .said

> and make it a peer dep

## .settled

`rhachet-roles-bhrowser` is a peer dependency of `rhachet-roles-bhrain`. the researcher reaches
the web through bhrowser by default, so a consumer that enrolls the researcher must be told —
by its package manager — to install the browser it relies on. it stays a pinned devDependency
here, so this repo's own tests run against an exact version.

## .landed

- `package.json`
