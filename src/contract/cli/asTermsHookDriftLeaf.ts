import { asTermsHookAuthorRows } from '@src/contract/cli/asTermsHookAuthorRows';
import { asTermsHookEntryCountText } from '@src/contract/cli/asTermsHookEntryCountText';

/**
 * .what = the branch that names the legacy term hook entries left in the claude settings, their
 *         authors, and the repair
 * .why = the learner declares its Stop hook now (fulcrum F063), so a settings entry that runs the
 *        term hook is a legacy copy, which runs beside the role's own hook on the seats that
 *        read it. `get` names it, whose it is, and the command that removes it
 */
export const asTermsHookDriftLeaf = (input: {
  authors: string[];
  settingsShown: string;
}): string =>
  [
    `   ├─ drift = ${asTermsHookEntryCountText({ count: input.authors.length })} of the legacy toggle in ${input.settingsShown}; any set or del clears the drift`,
    ...asTermsHookAuthorRows({ authors: input.authors }),
  ].join('\n');
