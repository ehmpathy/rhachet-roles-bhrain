import { isHumanTurn } from '@src/domain.operations/transcript/isHumanTurn';

import type { InstinctDaemonLine } from './getOneInstinctDaemonSlice';
import {
  INSTINCT_DAEMON_SCHEMA,
  type InstinctDaemonCursor,
} from './InstinctDaemonRecord';

/**
 * .what = the cursor an instinct starts at when it has none: the last human prompt
 * .why = a new watch judges the turn in flight, never the session's whole past; the same start a
 *        version down resets to, so the two never differ
 *
 * .note = a transcript with no human prompt starts at its first byte
 */
export const asInstinctDaemonCursorFresh = (input: {
  lines: InstinctDaemonLine[];
}): InstinctDaemonCursor => {
  const prompt = [...input.lines]
    .reverse()
    .find((line) => isHumanTurn(line.entry));
  const from = prompt?.from ?? 0;
  return { schema: INSTINCT_DAEMON_SCHEMA, offset: from, turnFrom: from };
};
