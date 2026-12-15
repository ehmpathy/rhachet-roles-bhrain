import { asLearnIsoDate } from '../asLearnIsoDate';
import type { Walk } from './Walk';

/**
 * .what = a walk id from the open date and a per-day ordinal: the third walk of a day → v2026_11_24.3
 * .why = the id names the walk's file and its journal section, and a journal may be committed;
 *        so the id carries the date and no time of day. the ordinal parts two walks of one day,
 *        and the openedAt field, never the id, orders walks
 */
export const asWalkId = (input: { at: string; walks: Walk[] }): string => {
  const day = `v${asLearnIsoDate({ iso: input.at }).replace(/-/g, '_')}`;
  const ordinal =
    input.walks.filter((walk) => walk.id.startsWith(`${day}.`)).length + 1;
  return `${day}.${ordinal}`;
};
