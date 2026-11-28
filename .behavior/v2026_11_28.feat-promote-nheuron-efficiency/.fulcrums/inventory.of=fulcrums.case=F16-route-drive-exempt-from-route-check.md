# F16 — route.drive is exempt from the `--route` check; the stone verbs carry it

## .the fork

- a. every verb that takes `--route` refuses a route the clone is not bound to, route.drive too
- b. the stone verbs (`route.stone.get · set · del · add`) refuse; route.drive reads any named route

## .taken

b. route.drive is a read that renders where a route stands, and its callers name a route on purpose:
the reminder daemon and the hooks drive the route they were handed, from a process whose seat is
the clone's. with the check in `stepRouteDrive`, the reminder acceptance case5 and the drive
integration suites refused a route the test had named, on ci. the harm #871 names is a WRITE to
another clone's route; every write passes through a stone verb, and each stone verb carries the check.

## .rework

clean: one `assertRouteIsBoundToClone` call in `stepRouteDrive`, plus an exemption for the daemon.

## .confidence

75%. low because route.drive also rewrites the named route's status-line file, a small write the
check does not see; it is a render of the route's own record, never a passage.

## .where

`src/domain.operations/route/stepRouteDrive.ts` · `src/contract/cli/route.ts` (`getRouteOrThrow`)

## .verdict

open
