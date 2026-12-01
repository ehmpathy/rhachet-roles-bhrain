import { UnexpectedCodePathError } from 'helpful-errors';

/**
 * .what = the one item of a list a caller has proven holds exactly one
 * .why = names the pick, with no positional access and no cast; a list of any other length is a
 *        defect in the caller's own guard, so it fails loud rather than picks a guess
 */
export const asOnlyItem = <T>(input: { items: T[] }): T => {
  const [only, ...rest] = input.items;
  if (only === undefined || rest.length > 0)
    throw new UnexpectedCodePathError('asOnlyItem expects exactly one item', {
      count: input.items.length,
    });
  return only;
};
