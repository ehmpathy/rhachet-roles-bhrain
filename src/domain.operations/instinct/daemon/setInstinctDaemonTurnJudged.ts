import { asInstinctDaemonOutboxPath } from './asInstinctDaemonOutboxPath';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import {
  INSTINCT_DAEMON_SCHEMA,
  type InstinctDaemonCursor,
  type InstinctDaemonOutboxEntry,
  type InstinctDaemonOwner,
  type InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = land one judged turn: the verdict into the outbox, then the cursor past the turn
 * .why = the outbox write comes first, so a crash leaves the cursor behind its verdict, and the
 *        next tick re-asks into the same keyed file; the cursor never runs ahead of a verdict
 *
 * .note = both writes check, under one hold on the session, that the session and the owner still
 *         match what the ask began under. a version up or a lost owner writes naught: the newer
 *         daemon owns the session now, and judges the range itself
 */
export const setInstinctDaemonTurnJudged = async (
  input: {
    home: string | null;
    session: InstinctDaemonSession;
    owner: InstinctDaemonOwner;
    role: string;
    slug: string;
    range: { from: number; to: number };
    verdict: { text: string; nudge: 'soft' | 'hard' } | null;
    cursorNext: InstinctDaemonCursor;
  },
  context?: {
    /**
     * .what = called once the verdict is settled (in the outbox, or clean), before the cursor write
     * .why = a cursor write that fails after it leaves the verdict out; the caller then retries
     *        the cursor alone, and never re-asks a range whose verdict the seat may already hold
     */
    onVerdictIssued?: () => void;
  },
): Promise<{
  landed: boolean;
  reason: 'landed' | 'session-moved' | 'owner-lost';
}> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const sessionKey = input.session.sessionKey;
  return withInstinctDaemonHold(
    { locks: paths.locks, key: `hold.session.${sessionKey}` },
    async () => {
      // the session must still be the one the ask began under
      const { record: session } =
        await getOneInstinctDaemonRecord<InstinctDaemonSession>({
          path: paths.sessionOf({ sessionKey }),
        });
      if (
        !session ||
        session.generation !== input.session.generation ||
        session.version !== input.session.version
      )
        return { landed: false, reason: 'session-moved' as const };

      // and this daemon must still own the version
      const { record: owner } =
        await getOneInstinctDaemonRecord<InstinctDaemonOwner>({
          path: paths.ownerOf({ version: input.owner.version }),
        });
      if (
        !owner ||
        owner.pid !== input.owner.pid ||
        owner.generation !== input.owner.generation
      )
        return { landed: false, reason: 'owner-lost' as const };

      // the verdict first, then the cursor; a re-ask that lands the same verdict keeps the extant
      // entry whole, so a retry never undoes its delivery (`said`, `tries`)
      const outboxPath = asInstinctDaemonOutboxPath({
        home: input.home,
        sessionKey,
        role: input.role,
        slug: input.slug,
        range: input.range,
      });
      const { record: entryFound } = input.verdict
        ? await getOneInstinctDaemonRecord<InstinctDaemonOutboxEntry>({
            path: outboxPath,
          })
        : { record: null };
      const isEntrySame =
        entryFound !== null &&
        input.verdict !== null &&
        entryFound.text === input.verdict.text &&
        entryFound.nudge === input.verdict.nudge;
      if (input.verdict && !isEntrySame) {
        const entry: InstinctDaemonOutboxEntry = {
          schema: INSTINCT_DAEMON_SCHEMA,
          role: input.role,
          slug: input.slug,
          range: input.range,
          text: input.verdict.text,
          nudge: input.verdict.nudge,
          tries: 0,
          reason: null,
          said: false,
        };
        await setInstinctDaemonRecord({ path: outboxPath, record: entry });
      }
      // the verdict is settled: queued, or clean with naught to say
      context?.onVerdictIssued?.();
      await setInstinctDaemonRecord({
        path: paths.cursorOf({
          sessionKey,
          role: input.role,
          slug: input.slug,
        }),
        record: input.cursorNext,
      });
      return { landed: true, reason: 'landed' as const };
    },
  );
};
