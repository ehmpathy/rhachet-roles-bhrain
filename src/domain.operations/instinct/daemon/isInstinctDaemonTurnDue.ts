import type { InstinctDaemonTurn } from './asInstinctDaemonTurnsPastCursor';

/**
 * .what = whether one turn's unjudged text is due for an ask now
 * .why = a batch delays judgment, never skips it: a closed turn is due at once; an open one waits
 *        until its oldest unjudged line nears the cache reach, or it nears the token cap
 *
 * .note = a turn with no seat text is never due: its cursor moves with no ask
 * .note = a line with no timestamp reads as due at the reach of the tick that first saw it, so
 *         `firstSeenAt` stands in for it
 */
export const isInstinctDaemonTurnDue = (input: {
  turn: InstinctDaemonTurn;
  now: Date;
  firstSeenAt: Date;
  flush: { reachMs: number; capChars: number };
}): boolean => {
  if (input.turn.chars === 0) return false;
  if (input.turn.isComplete) return true;
  if (input.turn.chars >= input.flush.capChars) return true;
  const oldest = input.turn.oldestAt
    ? new Date(input.turn.oldestAt)
    : input.firstSeenAt;
  return input.now.getTime() - oldest.getTime() >= input.flush.reachMs;
};
