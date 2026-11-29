import { createReadStream } from 'node:fs';
import { asInstinctDaemonLineOrNull } from './asInstinctDaemonLineOrNull';
import type { InstinctDaemonLine } from './getOneInstinctDaemonSlice';

/**
 * .what = the one whole transcript line that begins at a byte offset, or null where none does
 * .why = an open turn's prompt sits behind the judged offset; the ask needs it as context, so the
 *        daemon reads that one line alone rather than every byte from the prompt to the offset
 *
 * .note = a line with no newline yet (mid-write), an offset past the end, or a line that will not
 *         parse each read as null
 */
export const getOneInstinctDaemonLineAt = async (input: {
  transcriptPath: string;
  at: number;
}): Promise<InstinctDaemonLine | null> => {
  // .note = deliberate mutation: a stream yields chunks, so the line's bytes gather in place until
  //         the first newline; none leaves this function but as the return
  const chunks: Buffer[] = [];
  const stream = createReadStream(input.transcriptPath, { start: input.at });
  for await (const chunk of stream) {
    const buffer: Buffer = chunk;
    const cut = buffer.indexOf(0x0a);
    if (cut === -1) {
      chunks.push(buffer);
      continue;
    }
    chunks.push(buffer.subarray(0, cut));
    stream.destroy();
    return asInstinctDaemonLineOrNull({
      part: Buffer.concat(chunks).toString('utf-8'),
      from: input.at,
    });
  }
  return null;
};
