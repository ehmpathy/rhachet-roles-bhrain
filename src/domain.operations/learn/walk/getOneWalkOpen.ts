import type { Walk } from './Walk';

/**
 * .what = the open walk among a set, if any
 * .why = at most one walk is open at a time; the verbs and the hooks all act on it
 */
export const getOneWalkOpen = (input: { walks: Walk[] }): Walk | null =>
  input.walks.find((walk) => !walk.closedAt) ?? null;
