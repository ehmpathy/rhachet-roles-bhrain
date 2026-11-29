# F005 · the stop press alone, until the role declares a boot hook

- **the fork:** (a) the skeptic declares an `onBoot` hook beside `onStop`, so session start presses the doorbell · (b) only `onStop` is declared; the cli parses `--when hook.onBoot` and treats it as a watch-only press, so a role may declare it later
- **taken:** (b). every stop presses the doorbell and spawns a daemon if owed, so a session is watched from its first stop on; vision case 1 (session start spawns the daemon) holds for every turn after the first
- **rework:** clean — one hook entry in `getSkepticRole.ts`, plus the init manifest snapshots that list the role's hooks; the press and the parse already exist (`asInstinctOfCallFromArgv` accepts `hook.onBoot`; `setInstinctDaemonDoorbellPressed` with `isStop: false`)
- **confidence:** 75% — the cost is the first turn of a session: a long autonomous first turn is judged only from its first stop, never while it runs
- **where:** `5.1.execution.from_vision.yield.md` t15
- **verdict:** awaited
