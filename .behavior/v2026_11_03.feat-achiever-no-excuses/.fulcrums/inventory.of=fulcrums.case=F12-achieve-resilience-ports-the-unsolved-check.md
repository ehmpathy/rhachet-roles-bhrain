# F12 — achieve.resilience ports the collaborator's unsolved check, and leans on route.owner

## .the fork

- (a) design two new onStop checks from the laws
- (b) port nheuron's `collaborator.unsolved.check` (role=collaborator, 657 lines, live as `--when hook.onStop`), split along its two halves, into role=achiever

## .taken: (b)

the pioneer check already holds both laws, hardened by incidents:

| ported skill | the half it ports | passes when |
|---|---|---|
| `achieve.resilience.via.solution --when hook.onStop` | an unsolved line (not done, not proven, guess, issue, owed, …) | a tool call of this turn names the line's key and ran the read or the fix, or seated a builder with the outcome named; or a `solution: <slug>` line cites an open init.achievement record whose route has a live owner |
| `achieve.resilience.via.charter --when hook.onStop` | a hand-up line (needs your terminal, your call, only you, waits on the commander, …) | `read: <command> · refused: <its text>` from a call of this turn; or `limit: charter <name> · owed by <holder>: <command> · levers tried: <verb>, <verb>` on a turn that read the charter |

- a promise with a future hour ties naught: the pioneer check exists because that shape passed `achiever.solution.check` with no work behind it
- the reply-line key is `solution:` (S33)
- role home: the achiever owns both; the collaborator cites them; nheuron's copy retires by reseed (S34)

## .the dependency

- the `solution: <slug>` tie asks `rhx route.owner get --route <the achievement route>`; an orphaned or absent owner is no tie (S32)
- route.owner is not yet in bhrain: tasks #863 (get | set | del, orphan detection) and #872 (per-clone bind, owner mark). this route expects them built and depends on them
- ship order (S35): the solution check ships now with the this-turn act ties alone; the `solution: <slug>` tie lands when #863 does, and until then a cited slug ties naught

## .rework: clean

the split, the names, and the dependency are declarations; no caller is built on them yet

## .confidence: 80%

- the port shape is read from the pioneer's header, not yet its 657 lines
- the `solution: <slug>` tie is designed against #863's contract, which is specified but unbuilt

## .where

- source: <owner>/nheuron tree `<name>/feat-2026-11-01`, `.agent/repo=.this/role=collaborator/skills/collaborator.unsolved.check.sh`
- live use: tree `direction/rhachet-efficiency`, achievement `collaborator-unsolved-check-fits-its-share`
- dependency: ehmpathy/rhachet-roles-bhrain #863, #872
- reseed: <owner>/nheuron #387 retires `collaborator.unsolved.check` once bhrain ships the two checks
