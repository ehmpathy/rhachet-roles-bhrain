import { ConstraintError } from 'helpful-errors';

import { getOneInstinctsState } from '../getOneInstinctsState';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { asInstinctDaemonRepoRootsOfSessions } from './asInstinctDaemonRepoRootsOfSessions';
import { getAllInstinctDaemonRecordsOfDir } from './getAllInstinctDaemonRecordsOfDir';
import type { InstinctDaemonSession } from './InstinctDaemonRecord';

/**
 * .what = each session of `version` whose repo's toggle file will not parse, with the reason
 * .why = the owed read idles such a repo alone; this read lets the tick name it in `daemon.log`,
 *        so a torn toggle never reads as a normal idle (rule.forbid.surprises)
 *
 * .note = only a ConstraintError (the parse refusal) counts as torn; any other fault surfaces
 */
export const getAllInstinctDaemonSessionsOfTornToggles = async (input: {
  home: string | null;
  version: string;
}): Promise<Array<{ session: InstinctDaemonSession; reason: string }>> => {
  const paths = asInstinctDaemonPaths({ home: input.home });

  // the sessions of this version; another version's daemon names its own
  const records = await getAllInstinctDaemonRecordsOfDir<InstinctDaemonSession>(
    { dir: paths.sessionsDir },
  );
  const sessions = records
    .map((each) => each.record)
    .filter((session) => session.version === input.version);

  // each repo's toggle, read once; a parse refusal is the torn case
  const torn = await Promise.all(
    asInstinctDaemonRepoRootsOfSessions({ sessions }).map(async (repoRoot) => {
      try {
        await getOneInstinctsState({ repoRoot });
        return null;
      } catch (error) {
        if (!(error instanceof ConstraintError)) throw error;
        return { repoRoot, reason: error.message };
      }
    }),
  );
  const tornByRepo = new Map(
    torn.flatMap((each) =>
      each ? [[each.repoRoot, each.reason] as const] : [],
    ),
  );

  return sessions.flatMap((session) => {
    const reason = tornByRepo.get(session.repoRoot);
    return reason === undefined ? [] : [{ session, reason }];
  });
};
