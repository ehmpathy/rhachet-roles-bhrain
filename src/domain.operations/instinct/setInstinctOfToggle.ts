import { ConstraintError } from 'helpful-errors';

import type { InstinctToggle } from './asInstinctsStateFromText';
import { asInstinctsStateWithToggle } from './asInstinctsStateWithToggle';
import { getOneInstinctsOfRole } from './getOneInstinctsOfRole';
import { getOneInstinctsState } from './getOneInstinctsState';
import { setInstinctsState } from './setInstinctsState';
import { withInstinctsStateHold } from './withInstinctsStateHold';

/**
 * .what = the slugs one call acts on: every instinct the role declares, or the one `--to` names
 * .why = `--to` narrows `set` to one instinct, so a repo can keep one and drop another; an
 *        unknown slug fails loud with the slugs the role does declare
 */
export const asInstinctSlugsOfCall = (input: {
  role: string;
  declared: string[];
  to: string | null;
}): string[] => {
  if (input.to === null) return input.declared;
  if (input.declared.includes(input.to)) return [input.to];
  throw new ConstraintError(
    `role "${input.role}" declares no instinct "${input.to}"`,
    {
      declared: input.declared,
      hint: 'pick one of the declared slugs, or drop --to to act on all',
    },
  );
};

/**
 * .what = turn one role's instincts enabled, disabled, or absent (del)
 * .why = the throttle on the daemon's spend: the role declares its Stop hook, and the hook reads
 *        this state at each stop; an instinct runs only once its state reads enabled
 *
 * .note = state only: no settings write. a role hook reaches every actor that holds the role,
 *         peers and enrolled clones included, where a hook a skill wrote reaches only the repo
 *         actor under rhachet >=1.54 (fulcrum F063)
 * .note = idempotent: each verb converges, and a rerun writes the same state
 * .note = `del` takes no `--to`: it removes the role's state whole; disable one instinct instead
 */
export const setInstinctOfToggle = async (input: {
  repoRoot: string;
  role: string;
  as: InstinctToggle | 'absent';
  to: string | null;
}): Promise<{
  slugs: string[];
  stateShown: string;
}> => {
  // del acts on the whole role
  if (input.as === 'absent' && input.to !== null)
    throw new ConstraintError('del removes the whole role; it takes no --to', {
      hint: `to stop one instinct, run: rhx instinct.of --role ${input.role} --to ${input.to} set --as disabled`,
    });

  // find the role and the slugs this call acts on
  const { instincts } = await getOneInstinctsOfRole({
    repoRoot: input.repoRoot,
    role: input.role,
  });
  const slugs = asInstinctSlugsOfCall({
    role: input.role,
    declared: instincts.map((instinct) => instinct.slug),
    to: input.to,
  });

  // each slug set, or the role removed; one hold spans the read and the write
  const { state, stateShown } = await withInstinctsStateHold(
    { repoRoot: input.repoRoot },
    async () => {
      const { state: prior } = await getOneInstinctsState({
        repoRoot: input.repoRoot,
      });
      const { pathShown } = await setInstinctsState({
        repoRoot: input.repoRoot,
        state: asInstinctsStateWithToggle({
          state: prior,
          role: input.role,
          slugs,
          toggle: input.as === 'absent' ? null : input.as,
        }),
      });
      return { state: prior, stateShown: pathShown };
    },
  );

  // a del reports only what the state held, so a del of no state never claims a removal
  const slugsShown =
    input.as === 'absent' ? Object.keys(state[input.role] ?? {}) : slugs;
  return { slugs: slugsShown, stateShown };
};
