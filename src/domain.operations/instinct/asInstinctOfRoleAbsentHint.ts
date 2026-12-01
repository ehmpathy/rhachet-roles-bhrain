/**
 * .what = the fix line for an `instinct.of` call with no `--role`
 * .why = the refusal must name the roles a caller may pass, never just "see --help"
 *        (rule.require.discoverability); with none linked, it names the step that links one
 */
export const asInstinctOfRoleAbsentHint = (input: {
  roles: string[];
}): string => {
  // no role here declares instincts: name the step that links one
  if (input.roles.length === 0)
    return 'no linked role here declares instincts; enroll one that does, then pass it: rhx instinct.of --role <role> get';

  // name each role a caller may pass, and a paste for the first
  return `pass one of: ${input.roles.join(', ')}; e.g. rhx instinct.of --role ${input.roles[0]} get`;
};
