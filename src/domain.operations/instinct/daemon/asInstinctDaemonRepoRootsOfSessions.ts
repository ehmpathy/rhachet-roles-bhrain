import type { InstinctDaemonSession } from './InstinctDaemonRecord';

/**
 * .what = each repo the sessions sit in, once, in first-seen order
 * .why = many seats share one repo, so its toggle state is read once per repo, never per seat
 */
export const asInstinctDaemonRepoRootsOfSessions = (input: {
  sessions: InstinctDaemonSession[];
}): string[] => [...new Set(input.sessions.map((session) => session.repoRoot))];
