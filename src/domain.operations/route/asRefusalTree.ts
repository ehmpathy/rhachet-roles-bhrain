import { asTreeLeaves, type TreeLeaf } from '@src/infra/cli/asTreeLeaves';

/**
 * .what = a refusal as a headline and a tree: what failed, then what was read, then the way out
 * .why = one shape for every refusal that reads a doc, so a driver finds the way out in one place:
 *        the last branch
 */
export const asRefusalTree = (input: {
  headline: string;
  leaves: TreeLeaf[];
}): string =>
  [
    input.headline,
    ...asTreeLeaves({ leaves: input.leaves }).map((line) => `   ${line}`),
  ].join('\n');

/**
 * .what = one fact read from a doc, as a leaf: its key, its value, and what is said of it
 * .why = the values of a refusal line up in one column, so the eye finds the `?` or the `no`
 */
export const asRefusalFact = (input: {
  key: string;
  value: string;
  why?: string | null;
}): string =>
  [
    input.key.padEnd(12),
    [input.value, ...(input.why ? [input.why] : [])].join('   '),
  ].join(' ');
