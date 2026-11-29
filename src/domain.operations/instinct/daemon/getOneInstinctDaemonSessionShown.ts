import { getOneFileSizeOrNull } from '@src/infra/fs/getOneFileSizeOrNull';

import { asInstinctDaemonCursorShown } from './asInstinctDaemonCursorShown';
import { asInstinctDaemonEnabledCount } from './asInstinctDaemonEnabledCount';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getAllInstinctDaemonRecordFiles } from './getAllInstinctDaemonRecordFiles';
import { getAllInstinctDaemonRecordsOfDir } from './getAllInstinctDaemonRecordsOfDir';
import { getOneInstinctsStateOrEmpty } from './getOneInstinctsStateOrEmpty';
import type {
  InstinctDaemonCursor,
  InstinctDaemonSession,
} from './InstinctDaemonRecord';

/**
 * .what = what `get` shows of one session: its outbox count, its read position, and how many
 *         instincts it runs
 * .why = the read position against the transcript is the operator's signal of caught up; the
 *        outbox is what the seat has yet to hear
 */
export const getOneInstinctDaemonSessionShown = async (input: {
  home: string | null;
  session: InstinctDaemonSession;
}): Promise<
  InstinctDaemonSession & {
    outbox: number;
    cursor: string;
    instinctsEnabled: number;
  }
> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const key = { sessionKey: input.session.sessionKey };
  const outboxFiles = await getAllInstinctDaemonRecordFiles({
    dir: paths.outboxDirOf(key),
  });
  const cursors = await getAllInstinctDaemonRecordsOfDir<InstinctDaemonCursor>({
    dir: paths.cursorsDirOf(key),
  });
  const transcriptBytes = await getOneFileSizeOrNull({
    path: input.session.transcriptPath,
  });
  const state = await getOneInstinctsStateOrEmpty({
    repoRoot: input.session.repoRoot,
  });
  return {
    ...input.session,
    outbox: outboxFiles.length,
    cursor: asInstinctDaemonCursorShown({
      offsets: cursors.map((each) => each.record.offset),
      transcriptBytes,
    }),
    instinctsEnabled: asInstinctDaemonEnabledCount({
      roles: input.session.roles,
      state,
    }),
  };
};
