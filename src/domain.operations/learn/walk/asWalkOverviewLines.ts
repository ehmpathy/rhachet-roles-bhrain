import { WALK_RULES } from './WALK_RULES';

/**
 * .what = the five stops as a numbered overview, one line each
 * .why = `open` and the Stop hook show the whole walk before its first stop
 */
export const asWalkOverviewLines = (): string[] =>
  WALK_RULES.stops.map((stop, index) => `${index + 1}. ${stop.title}`);
