import type { InstinctDaemonOutboxEntry } from './InstinctDaemonRecord';

/**
 * .what = the outbox entry after one say attempt
 * .why = a soft verdict is done once said; a hard one stays, marked said, so the held stop still
 *        delivers it; an unreached say counts a try and names why, until the cap stops the tries
 */
export const asInstinctDaemonOutboxEntryAfterSay = (input: {
  entry: InstinctDaemonOutboxEntry;
  outcome: { reached: true } | { reached: false; reason: string };
}): { entry: InstinctDaemonOutboxEntry | null } => {
  if (input.outcome.reached && input.entry.nudge === 'soft')
    return { entry: null };
  if (input.outcome.reached)
    return { entry: { ...input.entry, said: true, reason: null } };
  return {
    entry: {
      ...input.entry,
      tries: input.entry.tries + 1,
      reason: input.outcome.reason,
    },
  };
};
