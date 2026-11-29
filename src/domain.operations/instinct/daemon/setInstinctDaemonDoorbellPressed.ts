import type { InstinctDaemonSession } from './InstinctDaemonRecord';
import { setInstinctDaemonOutboxDelivered } from './setInstinctDaemonOutboxDelivered';
import { setInstinctDaemonSessionPressed } from './setInstinctDaemonSessionPressed';
import { setInstinctDaemonSpawned } from './setInstinctDaemonSpawned';

/**
 * .what = one hook's press: upsert the session's watch record, spawn the daemon if owed, and at a
 *         stop take what the outbox owes the seat
 * .why = the hook's whole job; it never waits on a brain. the boot press only watches; the stop
 *        press also hands back the verdicts a say could not land, for one held stop
 */
export const setInstinctDaemonDoorbellPressed = async (
  input: {
    home: string | null;
    press: Omit<InstinctDaemonSession, 'schema' | 'generation'>;
    now: string;
    isStop: boolean;

    /**
     * .what = the daemon's cli module, named by the contract layer that owns it
     */
    entry: string;
  },
  context?: {
    spawnDaemon?: (input: { home: string | null; entry: string }) => void;
  },
): Promise<{
  spawn: Awaited<ReturnType<typeof setInstinctDaemonSpawned>>;
  delivered: string[];
}> => {
  await setInstinctDaemonSessionPressed({
    home: input.home,
    press: input.press,
  });
  const spawn = await setInstinctDaemonSpawned(
    {
      home: input.home,
      version: input.press.version,
      now: input.now,
      entry: input.entry,
    },
    context,
  );
  if (!input.isStop) return { spawn, delivered: [] };
  const { texts } = await setInstinctDaemonOutboxDelivered({
    home: input.home,
    sessionKey: input.press.sessionKey,
  });
  return { spawn, delivered: texts };
};
