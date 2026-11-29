import { sayToClone } from '@src/domain.operations/route/reminder/sayToClone';

import { rm } from 'node:fs/promises';
import * as path from 'node:path';
import { asInstinctDaemonOutboxEntryAfterSay } from './asInstinctDaemonOutboxEntryAfterSay';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getAllInstinctDaemonRecordFiles } from './getAllInstinctDaemonRecordFiles';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import { getOneInstinctDaemonSayOutcome } from './getOneInstinctDaemonSayOutcome';
import { INSTINCT_DAEMON_LIMITS } from './INSTINCT_DAEMON_LIMITS';
import type {
  InstinctDaemonOutboxEntry,
  InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = the say boundary: `rhx clone say` into one clone, injectable
 * .note = `cwd` is the session's own repo: the daemon is machine-wide, so its own cwd is
 *         whichever repo pressed first, and a say from there would look up the wrong repo
 */
export type InstinctDaemonSay = (input: {
  addr: string;
  what: string;
  timeoutMs: number;
  cwd: string;
}) => Promise<{ reached: true } | { reached: false; reason: string }>;

/**
 * .what = one say outcome, for `daemon.log`
 */
export interface InstinctDaemonSayEvent {
  sessionKey: string;
  file: string;
  event: 'said' | 'unreached' | 'fault' | 'capped' | 'no-clone';
  detail: string;
}

/**
 * .what = say one outbox entry, then land its outcome under the session's hold
 * .why = a say is a unit of work up to its deadline, and a hold spans a state transition only
 *        (rule.require.locks-via-with-simple-mutex). so the say runs outside the hold, and the
 *        hold covers the outcome's write alone, onto the entry as it stands then. a stop that
 *        presses mid-say takes the outbox at once, never waits out the say
 *
 * .note = a stop that delivers this entry while the say is in flight lets the seat hear it twice,
 *         once said and once held: the outbox promises at least once, never drop
 */
const setOneOutboxEntrySaid = async (
  input: {
    locks: string;
    sessionKey: string;
    addr: string;
    repoRoot: string;
    dir: string;
    file: string;
  },
  context: { say: InstinctDaemonSay },
): Promise<InstinctDaemonSayEvent | null> => {
  const filePath = path.join(input.dir, input.file);
  const base = { sessionKey: input.sessionKey, file: input.file };

  // an entry already said, or past its cap, owes no say; a record write is atomic, so no hold
  const { record: entry } =
    await getOneInstinctDaemonRecord<InstinctDaemonOutboxEntry>({
      path: filePath,
    });
  if (!entry || entry.said) return null;
  if (entry.tries >= INSTINCT_DAEMON_LIMITS.sayTriesCap)
    return {
      ...base,
      event: 'capped' as const,
      detail: `${entry.tries} tries, last: ${entry.reason ?? 'unknown'}`,
    };

  // say it; a fault settles as unreached and named, so one say never halts the daemon
  const outcome = await getOneInstinctDaemonSayOutcome({
    said: context.say({
      addr: input.addr,
      what: entry.text,
      timeoutMs: INSTINCT_DAEMON_LIMITS.sayDeadlineMs,
      cwd: input.repoRoot,
    }),
  });

  // land the outcome on the entry as it stands now; one a stop took mid-say stays gone
  await withInstinctDaemonHold(
    { locks: input.locks, key: `hold.session.${input.sessionKey}` },
    async () => {
      const { record: current } =
        await getOneInstinctDaemonRecord<InstinctDaemonOutboxEntry>({
          path: filePath,
        });
      if (!current) return;
      const after = asInstinctDaemonOutboxEntryAfterSay({
        entry: current,
        outcome,
      });
      if (after.entry === null) await rm(filePath, { force: true });
      if (after.entry !== null)
        await setInstinctDaemonRecord({ path: filePath, record: after.entry });
    },
  );
  if (outcome.reached)
    return { ...base, event: 'said' as const, detail: entry.nudge };
  if (outcome.isFault)
    return { ...base, event: 'fault' as const, detail: outcome.reason };
  return { ...base, event: 'unreached' as const, detail: outcome.reason };
};

/**
 * .what = say every unsaid verdict of one session into its clone
 * .why = the wake: a seat that stopped hears its verdict at once, with no stop held. what a say
 *        cannot reach stays in the outbox for the session's next stop to deliver
 *
 * .note = a seat with no clone address can never be said into; its outbox waits for the stop
 * .note = entries are said one after another, in file order, so a clone hears them in sequence
 */
export const setInstinctDaemonOutboxSaid = async (
  input: { home: string | null; session: InstinctDaemonSession },
  context?: { say?: InstinctDaemonSay },
): Promise<{ events: InstinctDaemonSayEvent[] }> => {
  const say = context?.say ?? sayToClone;
  const paths = asInstinctDaemonPaths({ home: input.home });
  const sessionKey = input.session.sessionKey;
  const dir = paths.outboxDirOf({ sessionKey });
  const named = await getAllInstinctDaemonRecordFiles({ dir });
  if (named.length === 0) return { events: [] };

  const addr = input.session.cloneAddr;
  if (!addr)
    return {
      events: [
        {
          sessionKey,
          file: '*',
          event: 'no-clone',
          detail: `${named.length} ${named.length === 1 ? 'verdict waits' : 'verdicts wait'} for the stop`,
        },
      ],
    };

  // say each in turn; the walk carries the events so far
  const sayEach = async (
    rest: string[],
    events: InstinctDaemonSayEvent[],
  ): Promise<InstinctDaemonSayEvent[]> => {
    const [file, ...after] = rest;
    if (file === undefined) return events;
    const event = await setOneOutboxEntrySaid(
      {
        locks: paths.locks,
        sessionKey,
        addr,
        repoRoot: input.session.repoRoot,
        dir,
        file,
      },
      { say },
    );
    return sayEach(after, event ? [...events, event] : events);
  };
  return { events: await sayEach(named, []) };
};
