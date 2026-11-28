import { given, then, when } from 'test-fns';

import { getOneInstinctBrainStackFault } from './getOneInstinctBrainStackFault';

/**
 * .what = integration case that proves this repo's own installed brains package passes the check
 * .why = the default path loads the real `rhachet-brains-anthropic` install; a bump that drops
 *        the patch, or the repl, would fault every seat, and only the real install shows it
 */
describe('getOneInstinctBrainStackFault', () => {
  given('[case1] this repo, on its own patched install', () => {
    when('[t0] the haiku repl is checked', () => {
      then('no fault', () => {
        expect(
          getOneInstinctBrainStackFault({ slug: 'claude/code/haiku' }),
        ).toBeNull();
      });
    });
  });
});
