/**
 * .what = the log lines a batch keeps, once each repeat is held quiet for its window
 * .why = a daemon that faults on every tick would fill its log with one line; the first of a kind
 *        is kept, and the same line is said again only once its quiet window has passed
 *
 * .note = a line's kind is its text with the timestamp stripped, so two ticks of one fault match
 */
export const asInstinctDaemonLogLinesKept = (input: {
  lines: string[];
  lastSaidAt: Record<string, string>;
  now: Date;
  quietMs: number;
}): { kept: string[]; lastSaidAt: Record<string, string> } =>
  input.lines.reduce<{ kept: string[]; lastSaidAt: Record<string, string> }>(
    (acc, line) => {
      const prior = acc.lastSaidAt[line];
      const isQuiet =
        prior !== undefined &&
        input.now.getTime() - new Date(prior).getTime() < input.quietMs;
      if (isQuiet) return acc;
      return {
        kept: [...acc.kept, `${input.now.toJSON()} ${line}`],
        lastSaidAt: { ...acc.lastSaidAt, [line]: input.now.toJSON() },
      };
    },
    { kept: [], lastSaidAt: input.lastSaidAt },
  );
