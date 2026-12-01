import type { InstinctDaemonOutboxEntry } from './InstinctDaemonRecord';

/**
 * .what = whether a stop must deliver an outbox entry
 * .why = a soft verdict a say already landed is done; an unsaid one (or one whose tries capped)
 *        is delivered by the stop; a hard verdict is always delivered by the stop, said or not,
 *        so a hard flag can never be missed (vision q9)
 */
export const isInstinctDaemonEntryOwedToStop = (input: {
  entry: InstinctDaemonOutboxEntry;
}): boolean => input.entry.nudge === 'hard' || !input.entry.said;
