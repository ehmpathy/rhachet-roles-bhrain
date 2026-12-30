import { BadRequestError } from 'helpful-errors';

/**
 * .what = narrows the raw --repair argument to `now` | `later`, or throws
 * .why = a typo (`--repair latr`) must fail loud at the boundary, never read as a repair now
 *
 * .note = an omitted --repair returns undefined; `setStoneAsConcernAbsorbed` reads that as `now`
 */
export const asConcedeRepair = (input: {
  raw: string | undefined;
}): 'now' | 'later' | undefined => {
  if (input.raw === undefined) return undefined;
  if (input.raw === 'now' || input.raw === 'later') return input.raw;
  throw new BadRequestError(
    `invalid --repair: "${input.raw}". expected one of: now, later`,
  );
};
