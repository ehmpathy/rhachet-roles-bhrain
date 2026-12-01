import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { asInstinctDaemonRepoRootsOfSessions } from './asInstinctDaemonRepoRootsOfSessions';
import { getAllInstinctDaemonRecordsOfDir } from './getAllInstinctDaemonRecordsOfDir';
import { getAllInstinctsStatesOfRepos } from './getAllInstinctsStatesOfRepos';
import type { InstinctDaemonSession } from './InstinctDaemonRecord';
import { isInstinctDaemonSessionOwed } from './isInstinctDaemonSessionOwed';

/**
 * .what = every watched session a daemon of `version` owes work to
 * .why = the doorbell asks it before a spawn, and the daemon asks it at each tick to decide
 *        whether to exit; one read, so the two agree
 *
 * .note = a torn or absent session record is skipped, never fatal: the next press rewrites it
 * .note = the repo state is read once per repo, since many sessions share one repo
 */
export const getAllInstinctDaemonSessionsOwed = async (input: {
  home: string | null;
  version: string;
}): Promise<InstinctDaemonSession[]> => {
  const paths = asInstinctDaemonPaths({ home: input.home });

  // every session record on disk; an absent dir is no session at all
  const records = await getAllInstinctDaemonRecordsOfDir<InstinctDaemonSession>(
    { dir: paths.sessionsDir },
  );
  const sessions = records.map((each) => each.record);

  // the toggle state of each repo, read once; a malformed one idles that repo alone
  const states = await getAllInstinctsStatesOfRepos({
    repoRoots: asInstinctDaemonRepoRootsOfSessions({ sessions }),
  });

  return sessions.filter((session) =>
    isInstinctDaemonSessionOwed({
      session,
      version: input.version,
      state: states.get(session.repoRoot) ?? {},
    }),
  );
};
