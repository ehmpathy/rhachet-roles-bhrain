import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { asInstinctDaemonSpawnBudget } from './asInstinctDaemonSpawnBudget';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type { InstinctDaemonSpawnLedger } from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = count one spawn against the machine-wide respawn budget, or refuse it
 * .why = the check and the count sit under one hold, so two seats that press at once cannot both
 *        read room for a fifth spawn and spawn a sixth
 */
export const setInstinctDaemonSpawnCounted = async (input: {
  home: string | null;
  now: string;
  perHour: number;
}): Promise<{ allowed: boolean }> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  return withInstinctDaemonHold(
    { locks: paths.locks, key: 'spawns' },
    async () => {
      const { record } =
        await getOneInstinctDaemonRecord<InstinctDaemonSpawnLedger>({
          path: paths.spawns,
        });
      const budget = asInstinctDaemonSpawnBudget({
        ledger: record,
        now: input.now,
        perHour: input.perHour,
      });
      if (budget.allowed)
        await setInstinctDaemonRecord({
          path: paths.spawns,
          record: budget.ledgerNext,
        });
      return { allowed: budget.allowed };
    },
  );
};
