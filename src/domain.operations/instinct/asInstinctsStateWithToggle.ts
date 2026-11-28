import type {
  InstinctsState,
  InstinctToggle,
} from './asInstinctsStateFromText';

/**
 * .what = the state with one role's instincts set to one toggle, or with the role removed
 * .why = `set --as enabled|disabled` and `del` each rewrite one role and leave every other role
 *        as found
 *
 * .note = `toggle: null` removes the role whole, which is what `del` records
 */
export const asInstinctsStateWithToggle = (input: {
  state: InstinctsState;
  role: string;
  slugs: string[];
  toggle: InstinctToggle | null;
}): InstinctsState => {
  const { [input.role]: roleFound, ...rolesOther } = input.state;
  if (input.toggle === null) return rolesOther;
  const toggle = input.toggle;
  return {
    ...rolesOther,
    [input.role]: {
      ...(roleFound ?? {}),
      ...Object.fromEntries(input.slugs.map((slug) => [slug, toggle])),
    },
  };
};
