import { getOneWalkStopKeyOwed } from './getOneWalkStopKeyOwed';
import { WALK_RULES } from './WALK_RULES';
import type { Walk } from './Walk';

/**
 * .what = the next step an open walk owes (a stop, or the close); null once it is closed
 * .why = the hook, `open`, and `get` each name the same step the same way
 */
export const asWalkOwedStep = (input: {
  walk: Walk;
}): { step: string; question: string; cmd: string } | null => {
  if (input.walk.closedAt) return null;
  const key = getOneWalkStopKeyOwed({ walk: input.walk });
  const index = WALK_RULES.stops.findIndex((stop) => stop.key === key);
  if (index === -1)
    return {
      step: 'close',
      question:
        'the walk is whole. close it: it lands in the walk journal, so the walk outlives the session.',
      cmd: "rhx learn.via.walk close [--captured '<what you captured>'] [--file <journal md>]",
    };
  const stop = WALK_RULES.stops[index]!;
  return {
    // a human reads the step, so it names the title; the key rides in the cmd
    step: `stop ${index + 1} of ${WALK_RULES.stops.length}, ${stop.title}`,
    question: stop.question,
    cmd: `rhx learn.via.walk set --stop ${stop.key} --say '<text>'`,
  };
};
