# F4 · the skills port to typescript, behind cli subpaths

## .the fork
nheuron's `learn.via.reflect` and `learn.via.walk` are `.sh` wrappers over standalone `.mjs` files.

- (a) copy the `.mjs` into `skills/`, with nheuron-only branches trimmed (the park-order check, the init wire)
- (b) port the logic into `src/` operations behind cli subpaths, with the `.sh` as an `import()` shim

## .taken
(b), as the wisher ruled (S2). the shape is `learn.terms.hook`'s:

- `skills/learn.via.{reflect,walk}.sh` — an `import('rhachet-roles-bhrain/cli/learn.via.{reflect,walk}')` shim
- `src/contract/cli/learn.via.{reflect,walk}.ts` — argv, verbs, the treestruct render, exit codes
- `src/domain.operations/learn/{reflect,walk}/` — transformers (turn order, due, refusal text) and communicators (the state files)
- `package.json` `exports` — one isolated subpath each (`rule.require.isolated-cli-subpath-exports`)

the onStop hook runs the shim's bash first, so a no-reflection stop can still exit before node starts.

## .rework
none owed: ruled.

## .confidence
100%. the wisher ruled it.

## .where
`src/domain.roles/learner/skills/learn.via.{reflect,walk}.sh` · `src/contract/cli/learn.via.{reflect,walk}.ts` · `src/domain.operations/learn/{reflect,walk}/` · `package.json` exports

## .verdict
ruled (S2): (b), proper typescript. the `.mjs` copy is rejected.
