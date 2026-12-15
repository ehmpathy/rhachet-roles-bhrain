import { WALK_RULES } from './WALK_RULES';

/**
 * .what = the words a walk uses for its pace: one stop per turn where the hooks are on, each
 *         stop now where they are off
 * .why = with the hooks on, only the Stop hook moves the turn, so each stop waits for a turn of
 *        its own. with them off, no hook moves the turn and `set` takes each stop at once; a
 *        render that told a hooks-off seat to end its turn would name a step that changes naught
 */
export const asWalkPace = (input: {
  isHooksOn: boolean;
}): { overview: string; next: string; owedSuffix: string } => {
  if (input.isHooksOn)
    return {
      overview: `${WALK_RULES.stops.length} stops, one per turn: the Stop hook serves each next stop in a turn of its own`,
      next: 'end this turn; the next stop gets a turn of its own',
      owedSuffix: ', in a turn of its own',
    };
  return {
    overview: `${WALK_RULES.stops.length} stops, in order: the walk hooks are off, so take each stop now, with no turn gate`,
    next: 'record the next stop now (no turn gate while the hooks are off)',
    owedSuffix: ' (record it now; no turn gate while the hooks are off)',
  };
};
