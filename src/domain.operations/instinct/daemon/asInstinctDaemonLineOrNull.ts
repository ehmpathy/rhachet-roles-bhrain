import { asInstinctEntryLean } from '@src/domain.operations/instinct/asInstinctEntryLean';
import { asTranscriptEntryOrNull } from '@src/domain.operations/instinct/asTranscriptEntryOrNull';

import type { InstinctDaemonLine } from './getOneInstinctDaemonSlice';

/**
 * .what = one transcript line, as the daemon holds it, or null where it will not parse
 * .why = the slice read and the one-line prompt read share one parse, so a line reads the same
 *        whichever path fetched it
 *
 * .note = `part` is the line's text without its newline; `to` counts the newline it ended on
 */
export const asInstinctDaemonLineOrNull = (input: {
  part: string;
  from: number;
}): InstinctDaemonLine | null => {
  const entry = asTranscriptEntryOrNull({ line: input.part });
  if (entry === null) return null;
  return {
    from: input.from,
    to: input.from + Buffer.byteLength(input.part, 'utf-8') + 1,
    at: typeof entry.timestamp === 'string' ? entry.timestamp : null,
    entry: asInstinctEntryLean({ entry }),
  };
};
