import type { InstinctDaemonSpawnLedger } from './InstinctDaemonRecord';

const HOUR_MS = 3_600_000;

/**
 * .what = the spawns of the last hour, from the ledger
 * .why = the respawn budget and `get` count the same window, so one transformer holds it
 */
export const asInstinctDaemonSpawnsOfHour = (input: {
  ledger: InstinctDaemonSpawnLedger | null;
  now: string;
}): string[] => {
  const nowMs = Date.parse(input.now);
  return (input.ledger?.spawnedAt ?? []).filter(
    (at) => nowMs - Date.parse(at) < HOUR_MS,
  );
};
