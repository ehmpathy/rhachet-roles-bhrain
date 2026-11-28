# F6 — register the fronts in the role hooks now, not via `mech.yml`

## .the fork
in nheuron the fronts replace stock through `mech.yml` entries (`replaces:`, `front:`) and the
rhachet dispatch manifest. here, hooks are declared in `getDriverRole.ts:36-80` and
`getLearnerRole.ts:21-38` as `./node_modules/.bin/rhx <skill> --mode hook`.

- (a) swap each `command` in the role hooks to `bash .agent/repo=bhrain/role=<role>/inits/claude.hooks/<front>.sh`
- (b) wait for rhachet#858, then let `mech.yml` render the hook lines

## .taken
(a). it ships the cost cut on today's rhachet (`1.54.3`), with no peer release. the role inits dir
already links into `.agent/repo=bhrain/role=driver/inits` (a symlink to `dist`), so the path
resolves in this repo and in every consumer after `rhx upgrade`. each front finds its stock skill
beside it (`../../skills/<x>.sh`), not under `node_modules/rhachet-roles-bhrain/dist`.

## .rework
clean: six `command` strings.

## .confidence
95%. verified: this repo's `hooks.dispatch.manifest` renders the mechanic's
`bash .agent/repo=ehmpathy/role=mechanic/inits/claude.hooks/*.sh` hooks as kind `shell`, path
verbatim, with the filter and timeout from the role. the fronts take that shape.

## .where
5.1 execution, #860.
