import { asInstinctDaemonBreakerKey } from './asInstinctDaemonBreakerKey';
import { asInstinctDaemonOutboxPath } from './asInstinctDaemonOutboxPath';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import { INSTINCT_DAEMON_LIMITS } from './INSTINCT_DAEMON_LIMITS';
import {
  INSTINCT_DAEMON_SCHEMA,
  type InstinctDaemonBreaker,
  type InstinctDaemonOutboxEntry,
  type InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = queue one notice to a seat whose brain env breaker is open, once per open
 * .why = an open breaker skips every ask of the seat, so the seat would hear naught and read the
 *        silence as clean; the notice rides the outbox, so a say or the next stop delivers it
 *
 * .note = the notice and the mark sit under the breaker's own hold, so two ticks never queue it
 *         twice, and a close (which clears the marks) re-arms it for the next open
 */
export const setInstinctDaemonBreakerNoticed = async (input: {
  home: string | null;
  session: InstinctDaemonSession;
}): Promise<{ isNoticed: boolean }> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const envKey = asInstinctDaemonBreakerKey({
    brainEnv: input.session.brainEnv,
  });
  const file = paths.breakerOf({ envKey });
  return withInstinctDaemonHold(
    { locks: paths.locks, key: `breaker.${envKey}` },
    async () => {
      // a closed breaker owes no notice; a seat already told owes none again
      const { record } =
        await getOneInstinctDaemonRecord<InstinctDaemonBreaker>({ path: file });
      if (!record?.open) return { isNoticed: false };
      const noticed = record.noticed ?? []; // a record written before the field reads as none
      if (noticed.includes(input.session.sessionKey))
        return { isNoticed: false };

      // the notice first, then the mark: a crash between them re-queues the same file, never loses it
      const entry: InstinctDaemonOutboxEntry = {
        schema: INSTINCT_DAEMON_SCHEMA,
        role: 'daemon',
        slug: 'breaker-open',
        range: { from: 0, to: 0 },
        text: `🫧 instincts paused: brain env ${envKey} failed ${INSTINCT_DAEMON_LIMITS.faultsToOpen} asks in a row, so no instinct is asked until a human closes it. tell your human; once the login works, they run at their own terminal: rhx instinct._.daemon set --as alive`,
        nudge: 'soft',
        tries: 0,
        reason: null,
        said: false,
      };
      await setInstinctDaemonRecord({
        path: asInstinctDaemonOutboxPath({
          home: input.home,
          sessionKey: input.session.sessionKey,
          role: entry.role,
          slug: entry.slug,
          range: entry.range,
        }),
        record: entry,
      });
      await setInstinctDaemonRecord({
        path: file,
        record: { ...record, noticed: [...noticed, input.session.sessionKey] },
      });
      return { isNoticed: true };
    },
  );
};
