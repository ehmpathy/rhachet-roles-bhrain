import { asInstinctDaemonBreakerAfterAsk } from './asInstinctDaemonBreakerAfterAsk';
import { asInstinctDaemonBreakerKey } from './asInstinctDaemonBreakerKey';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import { INSTINCT_DAEMON_LIMITS } from './INSTINCT_DAEMON_LIMITS';
import type { InstinctDaemonBreaker } from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = count one ask's outcome against its brain env's breaker
 * .why = the read and the write sit under one hold, so two instincts that fault at once each count,
 *        and exactly one of them sees the count open the breaker
 */
export const setInstinctDaemonBreakerCounted = async (input: {
  home: string | null;
  brainEnv: string | null;
  outcome: 'clean' | 'fault';
  tickAt: string;
}): Promise<{ breaker: InstinctDaemonBreaker; isOpened: boolean }> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const envKey = asInstinctDaemonBreakerKey({ brainEnv: input.brainEnv });
  const file = paths.breakerOf({ envKey });
  return withInstinctDaemonHold(
    { locks: paths.locks, key: `breaker.${envKey}` },
    async () => {
      const { record } =
        await getOneInstinctDaemonRecord<InstinctDaemonBreaker>({ path: file });
      const next = asInstinctDaemonBreakerAfterAsk({
        breaker: record,
        outcome: input.outcome,
        faultsToOpen: INSTINCT_DAEMON_LIMITS.faultsToOpen,
        tickAt: input.tickAt,
      });
      await setInstinctDaemonRecord({ path: file, record: next });
      return { breaker: next, isOpened: next.open && !(record?.open ?? false) };
    },
  );
};
