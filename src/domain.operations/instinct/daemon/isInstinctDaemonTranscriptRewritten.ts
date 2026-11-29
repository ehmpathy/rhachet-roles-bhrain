import type { InstinctDaemonCursor } from './InstinctDaemonRecord';

/**
 * .what = whether a transcript was rewritten under its cursors: every instinct holds one, and the
 *         file is now shorter than the earliest
 * .why = a cursor past the end points at bytes that no longer exist, so each instinct must start
 *        fresh; an absent cursor already starts fresh, so it never signals a rewrite
 */
export const isInstinctDaemonTranscriptRewritten = (input: {
  cursors: (InstinctDaemonCursor | null)[];
  size: number;
}): boolean => {
  const held = input.cursors.flatMap((cursor) => (cursor ? [cursor] : []));
  if (held.length === 0 || held.length < input.cursors.length) return false;
  return input.size < Math.min(...held.map((cursor) => cursor.offset));
};
