import { isHumanTurn } from '@src/domain.operations/transcript/isHumanTurn';

import { createReadStream } from 'node:fs';
import { asInstinctDaemonCursorFresh } from './asInstinctDaemonCursorFresh';
import { asInstinctDaemonLineOrNull } from './asInstinctDaemonLineOrNull';
import type { InstinctDaemonLine } from './getOneInstinctDaemonSlice';
import type { InstinctDaemonCursor } from './InstinctDaemonRecord';

/**
 * .what = the cursor an instinct with none starts at, found by one pass over the transcript
 * .why = a fresh cursor needs only the last human prompt, never the lines before it. the pass keeps
 *        one line at a time, so its memory is flat in the transcript's size: a session hundreds of
 *        megabytes long would otherwise be held whole, and the daemon dies of heap before the
 *        fresh cursor can land, on every respawn
 *
 * .note = the same `asInstinctDaemonCursorFresh` the slice path used decides the start, so a fresh
 *         cursor lands at the same byte whichever read found it
 */
export const getOneInstinctDaemonCursorFresh = async (input: {
  transcriptPath: string;
}): Promise<InstinctDaemonCursor> => {
  // .note = deliberate mutation: a stream yields chunks, so the carry, the offset, and the last
  //         prompt seen update in place; none leaves this function but as the return
  const state: {
    carry: Buffer;
    at: number;
    prompt: InstinctDaemonLine | null;
  } = { carry: Buffer.alloc(0), at: 0, prompt: null };
  const stream = createReadStream(input.transcriptPath);
  for await (const chunk of stream) {
    const piece: Buffer = chunk;
    const buffer = Buffer.concat([state.carry, piece]);
    const cut = buffer.lastIndexOf(0x0a);
    if (cut === -1) {
      state.carry = buffer;
      continue;
    }
    state.carry = buffer.subarray(cut + 1);
    const parts = buffer.subarray(0, cut).toString('utf-8').split('\n');
    for (const part of parts) {
      const from = state.at;
      state.at += Buffer.byteLength(part, 'utf-8') + 1;
      if (!part.trim()) continue;
      const line = asInstinctDaemonLineOrNull({ part, from });
      if (line && isHumanTurn(line.entry)) state.prompt = line;
    }
  }
  return asInstinctDaemonCursorFresh({
    lines: state.prompt ? [state.prompt] : [],
  });
};
