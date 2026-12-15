import { asLearnMinsSince } from '../asLearnMinsSince';
import { asWalkAgo } from './asWalkAgo';
import { getOneWalkIdle } from './getOneWalkIdle';
import { getOneWalkLastClosedAt } from './getOneWalkLastClosedAt';
import type { Walk, WalkActivity } from './Walk';

/**
 * .what = the fix the due test names where the hooks have seen naught
 */
const HINT_HOOKS = 'turn the walk hooks on: rhx learn.via.walk.hook set on';

/**
 * .what = whether a walk is due, and why
 * .why = both must hold: a full interval since the last walk (or the first activity seen),
 *        and the seat woke from more than the idle bar. a walk taken mid-burst is a walk cut short.
 *        the activity is written only by the walk hooks, so with them off naught can be due,
 *        and the answer says so rather than a hint that waits on a record that never comes
 */
export const getOneWalkDue = (input: {
  activity: WalkActivity;
  walks: Walk[];
  now: number;
  byHand: boolean;
  everyMins: number;
  idleMins: number;
  isHooksOn: boolean;
}): { due: boolean; why: string } => {
  // with the hooks off, the activity due reads is never recorded
  if (!input.isHooksOn)
    return {
      due: false,
      why: `the walk hooks are off in this tree, and due reads the activity only they record (${HINT_HOOKS})`,
    };

  // the baseline: the last walk closed, else the first activity the hooks saw
  const lastWalkAt = getOneWalkLastClosedAt({ walks: input.walks });
  const baseline = lastWalkAt ?? input.activity.firstSeenAt;
  if (!baseline)
    return {
      due: false,
      // a semicolon, never a colon: the verdict line already reads `not due: ${why}`
      why: 'no baseline; no walk yet and the hooks have not yet seen this seat run (wait a turn)',
    };

  // a full interval since the baseline
  const since = asLearnMinsSince({ iso: baseline, now: input.now });
  const of = lastWalkAt ? 'the last walk' : 'the first activity seen';
  if (since < input.everyMins)
    return {
      due: false,
      why: `${asWalkAgo({ mins: since })} since ${of}, under the ${asWalkAgo({ mins: input.everyMins })} between walks`,
    };

  // the seat woke from idle
  const idle = getOneWalkIdle(input);
  if (!idle)
    return {
      due: false,
      why: `idle unknown (${asWalkAgo({ mins: since })} since ${of}); the prompt hook has not yet recorded this turn (wait a turn)`,
    };
  if (idle.mins <= input.idleMins)
    return {
      due: false,
      why: `idle only ${asWalkAgo({ mins: idle.mins })} (${idle.how}); a walk waits for more than ${asWalkAgo({ mins: input.idleMins })}`,
    };
  return {
    due: true,
    why: `${asWalkAgo({ mins: since })} since ${of}; idle ${asWalkAgo({ mins: idle.mins })} (${idle.how})`,
  };
};
