import type { InstinctDaemonSession } from './InstinctDaemonRecord';
import {
  type InstinctDaemonSay,
  type InstinctDaemonSayEvent,
  setInstinctDaemonOutboxSaid,
} from './setInstinctDaemonOutboxSaid';

/**
 * .what = say every session's outbox into its clone, each session at once
 * .why = the wake for every seat this daemon serves; one session's says never wait on another's
 */
export const setAllInstinctDaemonOutboxesSaid = async (
  input: { home: string | null; sessions: InstinctDaemonSession[] },
  context?: { say?: InstinctDaemonSay },
): Promise<{ events: InstinctDaemonSayEvent[] }> => {
  const says = await Promise.all(
    input.sessions.map((session) =>
      setInstinctDaemonOutboxSaid({ home: input.home, session }, context),
    ),
  );
  return { events: says.flatMap((each) => each.events) };
};
