import { asTermsHookAuthorRows } from '@src/contract/cli/asTermsHookAuthorRows';
import { asTermsHookEntryCountText } from '@src/contract/cli/asTermsHookEntryCountText';

/**
 * .what = the branch that names the legacy settings entries a toggle removed, or null
 * .why = the learner declares its Stop hook now (fulcrum F063), so every term hook entry left in
 *        the claude settings is a legacy copy: an older toggle's write, or a hand copy. each
 *        write removes them, and the caller must learn whose entry left. each author is one
 *        child row, an absent one in words
 */
export const asTermsHookAlsoRemovedLeaf = (input: {
  authorsRemoved: string[];
  settingsShown: string;
}): string | null => {
  if (input.authorsRemoved.length === 0) return null;
  const count = asTermsHookEntryCountText({
    count: input.authorsRemoved.length,
  });
  return [
    `   ├─ also removed = ${count} of the legacy toggle, from ${input.settingsShown}`,
    ...asTermsHookAuthorRows({ authors: input.authorsRemoved }),
  ].join('\n');
};
