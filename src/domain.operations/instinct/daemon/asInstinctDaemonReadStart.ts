import type { InstinctDaemonCursor } from './InstinctDaemonRecord';

/**
 * .what = the byte a session's one read starts at: the earliest start offset of its instincts
 * .why = one read serves every instinct, so it starts where the furthest-behind one left off. an
 *        absent cursor arrives here already fresh (its last prompt, found by a pass that holds one
 *        line), so the read never starts at the first byte only to find a prompt
 */
export const asInstinctDaemonReadStart = (input: {
  cursors: InstinctDaemonCursor[];
}): number => Math.min(...input.cursors.map((cursor) => cursor.offset));
