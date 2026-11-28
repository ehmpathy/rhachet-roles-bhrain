# F14 — a shell with no seat and no key is exempt from the `--route` check

## .the fork

- a. every caller that names `--route` must name its bound route; a shell with no bind is refused
- b. only a clone (a seat, or a key) is checked; a shell with no seat and no key names any `--route`, as before

## .taken

b. vision case 6 gives the rule for a clone, and the defect (#871) is a clone that drove a route
its peer was bound to. a shell has no peer to collide with. under a, every human and every test
harness that passes `--route` to a temp route with no bind (the acceptance suites do, throughout)
would be refused; that is a contract break the wish never asked for.

## .rework

clean: one guard line in `assertRouteIsBoundToClone`, and its `[case4] [t1]` clamp.

## .confidence

85%. low where a commander wants the shell checked too; then the guard line goes, and each
acceptance suite that names `--route` binds first.

## .where

`src/domain.operations/route/bind/assertRouteIsBoundToClone.ts`

## .verdict

open
