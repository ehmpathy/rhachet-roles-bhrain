import { BadRequestError } from 'helpful-errors';
import { given, then, when } from 'test-fns';

import { asResearchRefusalText } from './asResearchRefusalText';

describe('asResearchRefusalText', () => {
  given(
    '[case1] a refusal that declares its fix and the commands to run',
    () => {
      when('[t0] it is rendered', () => {
        then(
          'the header names the class, then the fix, then one command per line',
          () => {
            const text = asResearchRefusalText({
              error: new BadRequestError('this branch is already bound to x', {
                branch: 'feat/y',
                fix: 'one research per branch. checkout a branch of its own, or unbind the prior one:',
                run: [
                  'git checkout -b research/<name>',
                  "rhx rmsafe '.research/x/.bind/f.flag'",
                ],
              }),
            });

            expect(text).toEqual(
              [
                '✋ ConstraintError: this branch is already bound to x',
                '',
                'fix: one research per branch. checkout a branch of its own, or unbind the prior one:',
                '  git checkout -b research/<name>',
                "  rhx rmsafe '.research/x/.bind/f.flag'",
              ].join('\n'),
            );
          },
        );
      });
    },
  );

  given('[case2] a refusal that declares no fix', () => {
    when('[t0] it is rendered', () => {
      then('it falls back to the shared renderer', () => {
        const text = asResearchRefusalText({
          error: new BadRequestError('something else', { hint: 'try again' }),
        });

        expect(text).toMatch(/^✋ BadRequestError: something else/);
      });
    });
  });
});
