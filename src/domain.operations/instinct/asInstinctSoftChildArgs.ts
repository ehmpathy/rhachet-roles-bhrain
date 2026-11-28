/**
 * .what = the argv of the one soft child a stop spawns: the first instinct as `--to`, the rest as
 *         `--then`
 * .why = the child asks `--to` first, so its ask writes the shared judge prefix to the cache,
 *        then pours `--then` behind it (rule.require.prime-the-shared-prefix-before-a-pour)
 */
export const asInstinctSoftChildArgs = (input: {
  role: string;
  slugs: [string, ...string[]];
  transcriptPath: string;
}): string[] => {
  const [first, ...rest] = input.slugs;
  return [
    'instinct.of',
    '--role',
    input.role,
    '--to',
    first,
    ...(rest.length > 0 ? ['--then', rest.join(',')] : []),
    '--when',
    'hook.onStop.say',
    '--transcript',
    input.transcriptPath,
  ];
};
