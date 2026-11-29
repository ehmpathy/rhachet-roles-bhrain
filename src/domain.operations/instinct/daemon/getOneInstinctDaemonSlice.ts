import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { asInstinctDaemonLineOrNull } from './asInstinctDaemonLineOrNull';

/**
 * .what = one whole transcript line past a cursor, with the bytes it spans
 */
export interface InstinctDaemonLine {
  from: number;
  to: number;

  /**
   * .what = the line's own timestamp, or null where it carries none; the batch age reads it
   */
  at: string | null;
  entry: Record<string, unknown>;
}

/**
 * .what = the whole lines of a transcript from a byte offset to its last newline
 * .why = the daemon reads new bytes once: from the earliest cursor of a session's instincts to
 *        the transcript's length now. a line still mid-write has no newline yet, so it is left for
 *        the next tick, never judged torn
 *
 * .note = a line that will not parse is counted and skipped, through the same
 *         `asTranscriptEntryOrNull` the hand run's read uses
 * .note = `size` below `from` means the transcript was rewritten under the cursor (case 15)
 */
export const getOneInstinctDaemonSlice = async (input: {
  transcriptPath: string;
  from: number;
}): Promise<{
  lines: InstinctDaemonLine[];
  end: number;
  size: number;
  linesTorn: number;
}> => {
  const { size } = await stat(input.transcriptPath);
  if (size <= input.from)
    return { lines: [], end: input.from, size, linesTorn: 0 };

  // .note = deliberate mutation: a stream yields chunks, so the carry, the offset, and the lines
  //         accumulate in place; none leaves this function but as the return
  const lines: InstinctDaemonLine[] = [];
  const state = { carry: Buffer.alloc(0), at: input.from, torn: 0 };
  const stream = createReadStream(input.transcriptPath, {
    start: input.from,
    end: size - 1,
  });
  for await (const chunk of stream) {
    const piece: Buffer = chunk;
    const buffer = Buffer.concat([state.carry, piece]);
    const cut = buffer.lastIndexOf(0x0a);
    if (cut === -1) {
      state.carry = buffer;
      continue;
    }
    const whole = buffer.subarray(0, cut + 1);
    state.carry = buffer.subarray(cut + 1);
    const parts = whole.toString('utf-8').split('\n').slice(0, -1);
    for (const part of parts) {
      const bytes = Buffer.byteLength(part, 'utf-8') + 1;
      const from = state.at;
      state.at += bytes;
      if (!part.trim()) continue;
      const line = asInstinctDaemonLineOrNull({ part, from });
      if (line === null) state.torn += 1;
      if (line === null) continue;
      lines.push(line);
    }
  }
  return { lines, end: state.at, size, linesTorn: state.torn };
};
