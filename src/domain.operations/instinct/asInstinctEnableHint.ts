/**
 * .what = the paste that enables an instinct, with a real role where one is linked
 * .why = a hint with a `<role>` placeholder makes the human look up a slug the clone already knows
 */
export const asInstinctEnableHint = (input: { roles: string[] }): string =>
  `enable an instinct with: rhx instinct.of --role ${input.roles[0] ?? '<role>'} set --as enabled`;
