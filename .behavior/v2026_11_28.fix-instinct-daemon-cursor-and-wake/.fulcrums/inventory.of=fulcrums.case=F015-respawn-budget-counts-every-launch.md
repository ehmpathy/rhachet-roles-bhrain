# F015 · the respawn budget counts every launch, not only crash respawns

- **the fork:** r11 i006 blocker.2 asked that the budget (a) be counted under the spawn hold, (b)
  be surfaced when spent, and (c) count only crash respawns (a stale owner record never released).
  (a) and (b) landed. (c) is the fork: count every launch, or only the ones that follow a crash
- **taken:** count every launch
  - a crash at boot, before the first owner write, leaves no owner record. a crash-only count reads
    no stale record, so it counts zero, and the next press launches again. that is the exact
    infiloop the budget exists to cap (wish: no runaway daemons)
  - the cost of the taken path: a clean idle exit, then a cold start, spends a slot. at 5 slots per
    hour and an idle window of minutes, a seat meets that only on a churn of five idle exits within
    the hour, and the refusal now names itself in `daemon.log`
- **rework:** clean — the count is one call (`setInstinctDaemonSpawnCounted`) inside the spawn hold;
  to count crashes only is a predicate on its input, with no record change
- **confidence:** 80% — a boot crash with no owner record is a real shape (a bad import, a removed
  cwd); a churn of five clean exits in an hour is rare, yet not measured
- **where:** `src/domain.operations/instinct/daemon/setInstinctDaemonSpawned.ts`; `5.1.execution.from_vision` i006 lane r11
- **verdict:** awaited
