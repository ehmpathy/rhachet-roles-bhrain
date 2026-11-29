import type { InstinctsState } from '../asInstinctsStateFromText';
import type { InstinctDaemonSession } from './InstinctDaemonRecord';

/**
 * .what = whether a daemon of `version` owes work to this session
 * .why = the one work predicate: the doorbell spawns on it and the daemon exits on its absence, so
 *        the two can never disagree on whether a session needs a daemon
 *
 * .note = owed ⟺ the session is of this version, and its repo enables at least one instinct of a
 *         role the session runs. a session whose repo enables none costs zero asks and no daemon
 */
export const isInstinctDaemonSessionOwed = (input: {
  session: InstinctDaemonSession;
  version: string;
  state: InstinctsState;
}): boolean => {
  // a session of another version belongs to that version's daemon
  if (input.session.version !== input.version) return false;

  // owed only where a role the session runs has an instinct switched on
  return input.session.roles.some((role) =>
    Object.values(input.state[role] ?? {}).includes('enabled'),
  );
};
