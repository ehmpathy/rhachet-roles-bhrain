import { rm } from 'node:fs/promises';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';

/**
 * .what = remove every session record, so each daemon exits `not-owed` at its next tick
 * .why = a stop that keeps what each seat resumes from: cursors, outboxes, and toggles stay, so a
 *        seat's next stop re-registers and resumes from its cursor (vision contract)
 * .note = idempotent: an absent sessions dir is already the end state
 */
export const delAllInstinctDaemonSessions = async (input: {
  home: string | null;
}): Promise<{ removed: string }> => {
  const { sessionsDir } = asInstinctDaemonPaths({ home: input.home });
  await rm(sessionsDir, { recursive: true, force: true });
  return { removed: sessionsDir };
};
