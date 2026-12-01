import { asInstinctDaemonSpawnsOfHour } from './asInstinctDaemonSpawnsOfHour';
import type { InstinctDaemonSpawnLedger } from './InstinctDaemonRecord';
import { INSTINCT_DAEMON_SCHEMA } from './InstinctDaemonRecord';

/**
 * .what = whether one more spawn fits the respawn budget, and the ledger after it
 * .why = a daemon that crashes at boot would be respawned by every press of every seat; the
 *        budget caps that at N an hour machine-wide, so a broken build costs N spawns, not a storm
 *
 * .note = the ledger keeps only the last hour, so it never grows past N entries
 */
export const asInstinctDaemonSpawnBudget = (input: {
  ledger: InstinctDaemonSpawnLedger | null;
  now: string;
  perHour: number;
}): { allowed: boolean; ledgerNext: InstinctDaemonSpawnLedger } => {
  const recent = asInstinctDaemonSpawnsOfHour({
    ledger: input.ledger,
    now: input.now,
  });
  const allowed = recent.length < input.perHour;
  return {
    allowed,
    ledgerNext: {
      schema: INSTINCT_DAEMON_SCHEMA,
      spawnedAt: allowed ? [...recent, input.now] : recent,
    },
  };
};
