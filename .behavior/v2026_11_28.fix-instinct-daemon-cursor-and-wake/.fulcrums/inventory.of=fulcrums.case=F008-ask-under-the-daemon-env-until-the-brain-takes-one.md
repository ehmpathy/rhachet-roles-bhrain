# F008 · the daemon asks under its own env, until the brain context takes one per ask

- **the fork:** (a) each ask runs under the session's recorded `brainEnv`, as vision q8 says · (b) each ask runs under the daemon process's env; the session's `brainEnv` keys the breaker only
- **taken:** (b), for this round. the brain lookup inside `stepInstinct` reads the process env, and the daemon pours instincts concurrently, so a per-ask `process.env` swap would race. the right cure threads the env into the brain context as an input, which changes that context's contract for the hand run and the evals too
- **rework:** dirty in reach, clean in shape — a new input on the brain context and its callers; no record or contract the daemon writes changes. caught as `.dream/v2026_11_29.feat.daemon-asks-under-the-seat-brain-env.md`
- **the vision's skip rule waits with it:** the vision skips and logs a session whose record carries no env. under (b) that skip would buy naught, since a seat with an env is asked under the daemon's login too; a null env reads as the default login, which is the daemon's own where no seat set `CLAUDE_CONFIG_DIR`. the skip lands with the per-ask env, as one cure
- **confidence:** 65% — on a host with one login, (b) asks exactly as (a) would. on a host with two seats under two logins, both bill the login of whichever seat spawned the daemon, and a dead login on one seat can read as healthy
- **where:** `src/domain.operations/instinct/daemon/stepInstinctDaemonTick.ts` `askInstinctOfTurn`; `5.1.execution.from_vision.yield.md` .notes
- **verdict:** awaited
