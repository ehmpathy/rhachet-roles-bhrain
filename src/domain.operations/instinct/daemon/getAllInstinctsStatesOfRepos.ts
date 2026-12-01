import type { InstinctsState } from '../asInstinctsStateFromText';
import { getOneInstinctsStateOrEmpty } from './getOneInstinctsStateOrEmpty';

/**
 * .what = the instinct toggle state of each repo, read once each
 * .why = many sessions share one repo, so the daemon reads each repo's state once per tick
 *
 * .note = a malformed state file reads as no instinct enabled, so it idles that repo's sessions
 *         alone; the tick logs it (`getAllInstinctDaemonSessionsOfTornToggles`) and
 *         `rhx instinct.of get` names its fix; any other fault surfaces
 */
export const getAllInstinctsStatesOfRepos = async (input: {
  repoRoots: string[];
}): Promise<Map<string, InstinctsState>> => {
  const states = await Promise.all(
    input.repoRoots.map(
      async (repoRoot) =>
        [repoRoot, await getOneInstinctsStateOrEmpty({ repoRoot })] as const,
    ),
  );
  return new Map(states);
};
