import { asLearnMinsSince } from '../asLearnMinsSince';
import type { WalkActivity } from './Walk';

/**
 * .what = how long the seat sat idle before its current turn began; null when unknown
 * .why = a seat is never idle while it runs a tool, so idle is read at the turn's edge: the
 *        gap between the last Stop and the next prompt, which the prompt hook records. a hook
 *        trusts only that record. a call by hand with no prompt since the last Stop falls back
 *        to the time since that Stop: exact as the first act of a tick, an overcount later
 */
export const getOneWalkIdle = (input: {
  activity: WalkActivity;
  now: number;
  byHand: boolean;
}): { mins: number; how: string } | null => {
  const { lastStopAt, promptAt, idleBeforeMins } = input.activity;
  const isPromptAfterStop =
    promptAt !== null && (lastStopAt === null || promptAt >= lastStopAt);
  if (isPromptAfterStop)
    return idleBeforeMins === null
      ? null
      : { mins: idleBeforeMins, how: 'the gap before this turn began' };
  if (input.byHand && lastStopAt)
    return {
      mins: asLearnMinsSince({ iso: lastStopAt, now: input.now }),
      how: 'the time since the last Stop, as no prompt hook was recorded',
    };
  return null;
};
