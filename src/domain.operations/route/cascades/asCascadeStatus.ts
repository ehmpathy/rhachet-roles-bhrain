/**
 * .what = where a cascade stands: `waits` is not yet sent, `sent` has its task, `dropped` is work
 *         no longer owed
 */
export type CascadeStatus = 'waits' | 'sent' | 'dropped';

/**
 * .what = where a cascade stands, told by the `task` at its head
 * .why = the halt, the arrival, and the check of an answer each ask it, so the words that mean
 *        `dropped` are read in one place
 */
export const asCascadeStatus = (input: {
  task: string | null;
}): CascadeStatus => {
  if (input.task === null) return 'waits';
  return /^dropped\b/i.test(input.task) ? 'dropped' : 'sent';
};
