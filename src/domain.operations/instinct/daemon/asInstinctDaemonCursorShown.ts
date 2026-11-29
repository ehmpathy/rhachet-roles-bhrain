/**
 * .what = a session's read position, as `get` shows it: the earliest cursor against the transcript
 * .why = the earliest cursor is where the next read starts, so it alone says whether the daemon is
 *        caught up; a human reads one line, never one per instinct
 */
export const asInstinctDaemonCursorShown = (input: {
  offsets: number[];
  transcriptBytes: number | null;
}): string => {
  if (input.transcriptBytes === null) return 'transcript absent';
  if (input.offsets.length === 0) return 'none yet';
  const earliest = Math.min(...input.offsets);
  const behind = input.transcriptBytes - earliest;
  const at = `byte ${earliest.toLocaleString('en-US')}`;
  if (behind <= 0) return `${at} (caught up)`;
  return `${at} (behind by ${behind.toLocaleString('en-US')} bytes)`;
};
