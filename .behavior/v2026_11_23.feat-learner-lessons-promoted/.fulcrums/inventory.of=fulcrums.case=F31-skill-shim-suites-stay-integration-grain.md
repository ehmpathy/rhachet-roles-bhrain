# F31 — skill shim suites stay at integration grain

## .the fork
r009.nitpick.2 reads the three `src/contract/cli/learn.via.*` suites as contract grain, so
`.acceptance.test.ts`.
- rename them to acceptance
- keep them integration, and cover the acceptance grain apart

## .taken, why
keep them integration. every skill suite under `src/contract/cli/` in this repo is
`.integration.test.ts` that runs the real shim against a temp repo, with this package's dist linked
through `node_modules` (`learn.terms.hook.integration.test.ts` is the one these mirror).
acceptance here lives in `blackbox/` and runs the published package through `rhx init`; the
learner journey has that suite (`blackbox/learner.reflect-walk.journey.acceptance.test.ts`, 24
passed). so each grain holds its own suite.

## .rework
clean: a rename and a jest-config glob, no behavior change.

## .confidence — 87%
why not higher: the grain rule reads `src/contract/` as contract grain, and a reader may take the
path over the repo convention.

## .where
`src/contract/cli/learn.via.*.integration.test.ts`

## .verdict
open.
