import { given, then, when } from 'test-fns';

import { getOneBrainReplOfAnthropic } from './getOneBrainReplOfAnthropic';

describe('getOneBrainReplOfAnthropic', () => {
  given('[case1] the brains package is installed', () => {
    when('[t0] a registered slug is asked', () => {
      then('it returns the repl of that slug', () => {
        const repl = getOneBrainReplOfAnthropic({ slug: 'claude/code/haiku' });
        expect(repl).not.toBeNull();
        expect(repl?.slug).toEqual('claude/code/haiku');
      });
    });

    when('[t1] an unregistered slug is asked', () => {
      then('it returns null', () => {
        expect(getOneBrainReplOfAnthropic({ slug: 'no/such/brain' })).toEqual(
          null,
        );
      });
    });
  });
});
