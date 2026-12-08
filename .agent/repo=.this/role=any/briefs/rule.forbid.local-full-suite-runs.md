# rule.forbid.local-full-suite-runs

> **never run a full acceptance or integration suite on a shared machine. a full run belongs on cicd or on a grove. here, run any suite with a narrow scope: one file.**

## .why

a full acceptance run spawns many workers at once. one local run put a 12-core laptop at load 28 and starved the human at the keyboard. the cost lands on the person, never on the clone that started the run.

## .the shape

| run | where |
|---|---|
| any suite, scoped to one file | here |
| full acceptance or full integration | cicd (push, then `rhx git.release --watch`, then `rhx show.gh.test.errors` on a red check) or a grove |
| types, lint, format | here; each is light |

## .the test

> **does this command run more than one test file, on a machine that is neither cicd nor a grove?** yes → do not run it. narrow the scope to one file, or push and read the checks.

| when | then |
|---|---|
| `--what acceptance` or `--what integration` with no `--scope` | add a scope of one file |
| a snapshot needs a resnap | resnap one file at a time |
| a full run is the only proof wanted | push and read the checks; a push needs the human's go |
| a run started in the background | stop it when this rule fires; a moved run still loads the machine |

## .enforcement

- a full acceptance or integration run on a shared machine = **blocker**
- a full unit run with no file scope = **nitpick**

## .see also

- `rule.require.watch-release-after-push` (mechanic) — read the checks after a push
