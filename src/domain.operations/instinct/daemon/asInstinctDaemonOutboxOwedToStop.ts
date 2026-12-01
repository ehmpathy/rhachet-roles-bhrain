import type { InstinctDaemonOutboxEntry } from './InstinctDaemonRecord';
import { isInstinctDaemonEntryOwedToStop } from './isInstinctDaemonEntryOwedToStop';

/**
 * .what = the outbox entries a stop owes, each with its file and its text
 * .why = a stop takes only what it owes: a soft entry a say landed is gone, a hard one is owed
 *        even once said (`isInstinctDaemonEntryOwedToStop`)
 */
export const asInstinctDaemonOutboxOwedToStop = (input: {
  entries: Array<{ file: string; record: InstinctDaemonOutboxEntry }>;
}): Array<{ file: string; text: string }> =>
  input.entries
    .filter((each) => isInstinctDaemonEntryOwedToStop({ entry: each.record }))
    .map((each) => ({ file: each.file, text: each.record.text }));
