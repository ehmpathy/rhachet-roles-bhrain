/**
 * .what = the `instinct.of` header for one call: the role, its narrow, and the verb
 * .why = a header shows the inputs it ran on, so a call narrowed by `--to` never reads as one
 *        over the whole role; one render keeps get, set, del, and a run in the same order
 */
export const asInstinctOfCallShown = (input: {
  role: string;
  to: string | null;
  verb: string | null;
}): string =>
  [
    'instinct.of',
    `--role ${input.role}`,
    input.to ? `--to ${input.to}` : null,
    input.verb,
  ]
    .filter((part) => part !== null)
    .join(' ');
