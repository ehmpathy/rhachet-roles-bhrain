import { MalfunctionError } from 'helpful-errors';

/**
 * .what = the eval case slugs in a dir's file names, in slug order, each one a whole pair
 * .why = a case is two files; a forgotten half of a pair must fail loud, either way round,
 *        so a lone input never surfaces as a raw ENOENT and a lone expected never reads as an
 *        absent case (rule.require.evals-as-case-files)
 */
export const asInstinctEvalCaseSlugs = (input: { names: string[] }): string[] => {
  const slugsOf = (pattern: RegExp): string[] =>
    input.names
      .map((name) => pattern.exec(name)?.[1])
      .filter((slug): slug is string => slug !== undefined)
      .sort();
  const inputs = slugsOf(/^case=(.+)\.input\.given\.md$/);
  const expecteds = slugsOf(/^case=(.+)\.output\.expected\.json$/);
  const lackExpected = inputs.filter((slug) => !expecteds.includes(slug));
  const lackInput = expecteds.filter((slug) => !inputs.includes(slug));
  if (lackExpected.length > 0 || lackInput.length > 0)
    throw new MalfunctionError('an eval case lacks half of its file pair', {
      lackExpected,
      lackInput,
      hint: 'each case is `case=<kind>.<slug>.input.given.md` beside `case=<kind>.<slug>.output.expected.json`; add the absent half, or remove the orphan',
    });
  return inputs;
};
