/**
 * .what = the last `lines` lines of the daemon log, blank lines dropped
 * .why = `get` shows a human what the daemon did most recently, never the whole log
 */
export const asInstinctDaemonLogTail = (input: {
  text: string;
  lines: number;
}): string[] =>
  input.text
    .split('\n')
    .filter((line) => line.length > 0)
    .slice(-input.lines);
