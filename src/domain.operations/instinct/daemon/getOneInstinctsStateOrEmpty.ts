import { ConstraintError } from 'helpful-errors';

import type { InstinctsState } from '../asInstinctsStateFromText';
import { getOneInstinctsState } from '../getOneInstinctsState';

/**
 * .what = one repo's instinct toggle state, or no instinct enabled where the file is malformed
 * .why = the daemon idles a repo whose state it cannot read, alone; `rhx instinct.of get` names
 *        the defect with its fix. any other fault surfaces (rule.forbid.failhide)
 */
export const getOneInstinctsStateOrEmpty = async (input: {
  repoRoot: string;
}): Promise<InstinctsState> => {
  try {
    return (await getOneInstinctsState({ repoRoot: input.repoRoot })).state;
  } catch (error) {
    if (error instanceof ConstraintError) return {};
    throw error;
  }
};
