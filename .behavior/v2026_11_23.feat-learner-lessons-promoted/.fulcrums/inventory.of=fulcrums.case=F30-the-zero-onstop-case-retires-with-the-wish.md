# F30 — the zero-onStop case retires with the wish

## .the fork
r008.nitpick.1 asks that the retired `it registers no onStop hook at all` case be confirmed as an
approved intent shift.
- restore a zero-onStop assertion
- retire it, and pin the exact onStop set in its place

## .taken, why
retire it. the role declares the reflect and walk Stop hooks, each gated by a marker so an idle
seat exits before node (reflect `case10`, walk `case9`). the zero count stood in for "the withdrawn
term hook stays out"; that guard is kept (`🔴 no onStop hook is the term hook`), and the
replacement pins the exact two commands, which is stricter than a count.

the fork underneath is F2's: a role-declared, marker-gated hook, or a toggle that writes the Stop
entry into repo settings (the `learn.terms.hook` shape, #777) so the role declares none. a toggle
keeps the zero count true. F2 took the role-declared form; the cost it accepts is one bash spawn per
stop (and per prompt, for the walk) on every seat that links the learner, before the marker exits.
so the zero count retires with F2's choice, not with the wish alone.

## .rework
clean: the test reads one array. if the commander takes the toggle form, F2's rework (a
`learn.via.reflect.hook` toggle in the `learn.terms.hook` shape) restores `toHaveLength(0)`.

## .confidence — 80%
why not higher: the shift rests on F2's choice of a role-declared hook over a toggle, and the
commander has not yet ruled on either.

## .where
`src/domain.roles/learner/getLearnerRole.test.ts`,
`src/domain.roles/learner/getLearnerRoleHookRegistration.integration.test.ts`

## .verdict
open, for the commander at pr review.
