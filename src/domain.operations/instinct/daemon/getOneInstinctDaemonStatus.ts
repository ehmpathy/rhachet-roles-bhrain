import * as path from 'node:path';
import { asInstinctDaemonLogTail } from './asInstinctDaemonLogTail';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { asInstinctDaemonSpawnsOfHour } from './asInstinctDaemonSpawnsOfHour';
import { getAllInstinctDaemonRecordsOfDir } from './getAllInstinctDaemonRecordsOfDir';
import { getOneInstinctDaemonLogText } from './getOneInstinctDaemonLogText';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import { getOneInstinctDaemonSessionShown } from './getOneInstinctDaemonSessionShown';
import { INSTINCT_DAEMON_LIMITS } from './INSTINCT_DAEMON_LIMITS';
import type {
  InstinctDaemonBreaker,
  InstinctDaemonOwner,
  InstinctDaemonSession,
  InstinctDaemonSpawnLedger,
} from './InstinctDaemonRecord';
import { isInstinctDaemonOwnerLive } from './isInstinctDaemonOwnerLive';

/**
 * .what = what the daemon holds now: its owners, the sessions it watches, each outbox, each
 *         breaker, and the tail of its log
 * .why = `rhx instinct._.daemon get` shows a human what the daemon is up to, from one read
 */
export const getOneInstinctDaemonStatus = async (input: {
  home: string | null;
  now: Date;
  logLines: number;
}): Promise<{
  dir: string;
  owners: Array<InstinctDaemonOwner & { isLive: boolean }>;
  sessions: Array<
    InstinctDaemonSession & {
      outbox: number;
      cursor: string;
      instinctsEnabled: number;
    }
  >;
  breakers: Array<{ envKey: string } & InstinctDaemonBreaker>;
  respawns: { thisHour: number; perHour: number };
  logTail: string[];
}> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const { record: ledger } =
    await getOneInstinctDaemonRecord<InstinctDaemonSpawnLedger>({
      path: paths.spawns,
    });
  const owners = await getAllInstinctDaemonRecordsOfDir<InstinctDaemonOwner>({
    dir: paths.ownersDir,
  });
  const sessions =
    await getAllInstinctDaemonRecordsOfDir<InstinctDaemonSession>({
      dir: paths.sessionsDir,
    });
  const breakers =
    await getAllInstinctDaemonRecordsOfDir<InstinctDaemonBreaker>({
      dir: path.join(paths.dir, 'breakers'),
    });

  // each session beside its outbox, read position, and enabled count
  const sessionsShown = await Promise.all(
    sessions.map((each) =>
      getOneInstinctDaemonSessionShown({
        home: input.home,
        session: each.record,
      }),
    ),
  );
  const log = await getOneInstinctDaemonLogText({ path: paths.log });
  return {
    dir: paths.dir,
    owners: owners.map((each) => ({
      ...each.record,
      isLive: isInstinctDaemonOwnerLive({
        owner: each.record,
        now: input.now.toJSON(),
        staleMs: INSTINCT_DAEMON_LIMITS.staleMs,
      }),
    })),
    sessions: sessionsShown,
    breakers: breakers.map((each) => ({ envKey: each.name, ...each.record })),
    respawns: {
      thisHour: asInstinctDaemonSpawnsOfHour({
        ledger,
        now: input.now.toJSON(),
      }).length,
      perHour: INSTINCT_DAEMON_LIMITS.respawnsPerHour,
    },
    logTail: asInstinctDaemonLogTail({ text: log, lines: input.logLines }),
  };
};
