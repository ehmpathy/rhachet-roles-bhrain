import { given, then, when } from 'test-fns';

import { asInstinctOfCallFromArgv } from './asInstinctOfCallFromArgv';
import { asInstinctSoftChildArgs } from './asInstinctSoftChildArgs';

describe('asInstinctSoftChildArgs', () => {
  given('[case1] a stop with three soft instincts', () => {
    const args = asInstinctSoftChildArgs({
      role: 'skeptic',
      slugs: [
        'question-assumptions',
        'question-solutions',
        'question-fundamentals',
      ],
      transcriptPath: '/t.jsonl',
    });

    when('[t0] the child argv is composed', () => {
      then('the first is --to, the rest ride --then', () => {
        expect(args).toEqual([
          'instinct.of',
          '--role',
          'skeptic',
          '--to',
          'question-assumptions',
          '--then',
          'question-solutions,question-fundamentals',
          '--when',
          'hook.onStop.say',
          '--transcript',
          '/t.jsonl',
        ]);
      });
    });

    when('[t1] the child parses its own argv', () => {
      then('it reads the prime and the pour back whole', () => {
        const parsed = asInstinctOfCallFromArgv({ argv: args.slice(1) });
        expect(parsed).toMatchObject({
          call: {
            to: 'question-assumptions',
            then: ['question-solutions', 'question-fundamentals'],
          },
        });
      });
    });
  });

  given('[case2] a stop with one soft instinct', () => {
    when('[t0] the child argv is composed', () => {
      then('it carries no --then', () => {
        expect(
          asInstinctSoftChildArgs({
            role: 'skeptic',
            slugs: ['question-assumptions'],
            transcriptPath: '/t.jsonl',
          }),
        ).not.toContain('--then');
      });
    });
  });
});
