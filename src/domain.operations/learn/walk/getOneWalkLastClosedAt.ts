import type { Walk } from './Walk';

/**
 * .what = the most recent close of any walk; null when none has closed
 * .why = the due test measures its interval from the last walk; an open walk has no close,
 *        and iso instants sort as text, so the latest is the last in sort order
 */
export const getOneWalkLastClosedAt = (input: {
  walks: Walk[];
}): string | null =>
  input.walks
    .map((walk) => walk.closedAt)
    .filter((at): at is string => at !== null)
    .sort()
    .at(-1) ?? null;
