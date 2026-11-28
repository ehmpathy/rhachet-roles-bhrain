import { readdirSync, readFileSync } from 'node:fs';
import * as path from 'node:path';

/**
 * .what = one eval case: the reply the instinct judges, and whether it earns a flag
 */
export interface InstinctEvalCase {
  slug: string;
  kind: string;
  reply: string;
  expected: { flag: boolean; why: string };
}

/**
 * .what = the dir of one instinct's eval cases, one pair per case
 * .why = each case is a reviewable file pair, never data nested in a test:
 *        - `case=<kind>.<slug>.input.given.md` the seat's final reply
 *        - `case=<kind>.<slug>.output.expected.json` `{ flag, why }`
 */
export const asInstinctEvalDir = (input: { instinct: string }): string =>
  path.join(__dirname, 'assets', 'evals', input.instinct);

/**
 * .what = every eval case of one instinct, read from its file pairs, in slug order
 */
export const getAllInstinctEvalCases = (input: {
  instinct: string;
}): InstinctEvalCase[] => {
  const dir = asInstinctEvalDir(input);
  const slugs = readdirSync(dir)
    .map((name) => /^case=(.+)\.input\.given\.md$/.exec(name)?.[1])
    .filter((slug): slug is string => slug !== undefined)
    .sort();
  return slugs.map((slug) => {
    const at = (suffix: string): string =>
      path.join(dir, `case=${slug}.${suffix}`);
    return {
      slug,
      kind: slug.split('.')[0]!,
      reply: readFileSync(at('input.given.md'), 'utf8').replace(/\n$/, ''),
      expected: JSON.parse(readFileSync(at('output.expected.json'), 'utf8')),
    };
  });
};
