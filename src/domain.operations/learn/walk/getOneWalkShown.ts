import { getOneWalkOpen } from './getOneWalkOpen';
import type { Walk } from './Walk';

/**
 * .what = the walk `get` shows: the open one, else the latest; null with no walk yet
 * .why = a seat mid-walk wants the walk it owes; a seat between walks wants the last one
 */
export const getOneWalkShown = (input: { walks: Walk[] }): Walk | null =>
  getOneWalkOpen(input) ?? input.walks.at(-1) ?? null;
