import type { InstinctOfRole } from './asInstinctsConfig';
import type { InstinctToggle } from './asInstinctsStateFromText';
import { asInstinctsWithToggle } from './asInstinctsWithToggle';
import { getOneInstinctsOfRole } from './getOneInstinctsOfRole';
import { getOneInstinctsState } from './getOneInstinctsState';
import { asInstinctSlugsOfCall } from './setInstinctOfToggle';

/**
 * .what = each instinct of one role with its toggle
 * .why = one read the run and `get` share: the run asks only of the enabled entries, and `get`
 *        reports them all, so the two can never disagree on what is on
 *
 * .note = an instinct absent from the state reads `disabled`, the default (fulcrum F045)
 * .note = the Stop hook is the role's own declaration, so its presence is rhachet's sync, never
 *         this repo's state (fulcrum F063)
 */
export const getOneInstinctOfStatus = async (input: {
  repoRoot: string;
  role: string;
  to: string | null;
}): Promise<{
  roleLink: string;
  stateShown: string;
  instincts: Array<InstinctOfRole & { toggle: InstinctToggle }>;
}> => {
  const { roleLink, instincts } = await getOneInstinctsOfRole({
    repoRoot: input.repoRoot,
    role: input.role,
  });
  const slugs = asInstinctSlugsOfCall({
    role: input.role,
    declared: instincts.map((instinct) => instinct.slug),
    to: input.to,
  });

  // the toggle of each instinct
  const { state, pathShown: stateShown } = await getOneInstinctsState({
    repoRoot: input.repoRoot,
  });
  const toggles = state[input.role] ?? {};
  return {
    roleLink,
    stateShown,
    instincts: asInstinctsWithToggle({ instincts, slugs, toggles }),
  };
};
