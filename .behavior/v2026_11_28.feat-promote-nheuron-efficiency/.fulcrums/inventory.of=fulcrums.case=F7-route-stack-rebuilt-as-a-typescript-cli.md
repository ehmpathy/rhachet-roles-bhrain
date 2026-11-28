# F7 — route.stack rebuilt as a typescript cli, contract kept

## .the fork
the nheuron `route.stack.sh` (293 lines) takes a hand-rolled `mkdir` lock with a 10 s sleep loop
and makes three nested `rhx route.bind.*` calls, each a lazy-cli node boot.

- (a) port the bash skill as is
- (b) rebuild as `src/contract/cli/route.stack.ts` (own subpath export, as `route.reminder`), with
  `withSimpleMutex` over the stack file and the bind operations called in process; the skill file
  becomes a one-line `exec node -e "import('rhachet-roles-bhrain/cli/route.stack')…"`

## .taken
(b). the bound says keep the behavior and rebuild what fails the mechanic rules.
`rule.require.locks-via-with-simple-mutex` (a blocker) forbids the `mkdir` lock. the verbs, flags,
stack file path and format, outputs, exit codes and the crash rules (frame before rebind on push,
rebind before frame drop on pop, `stale` mark) all stay; the nheuron suite runs against the
rebuild unchanged.

## .rework
clean: the suite pins the contract either way.

## .confidence
75%. a typescript rebuild costs more time against the 4-hour deadline than a port.

## .where
5.1 execution, #870.
