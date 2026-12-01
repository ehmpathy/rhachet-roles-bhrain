import { given, then, when } from 'test-fns';

import { asTermsHookReachLeaves } from './asTermsHookReachLeaves';

const TEST_CASES: {
  description: string;
  layout: 'split' | 'old';
  expected: string[];
}[] = [
  {
    description: 'the split layout reaches enrolled seats, never plain claude',
    layout: 'split',
    expected: [
      '   ├─ reaches = every seat enrolled via rhx enroll that holds the learner, the repo actor and each peer',
      '   ├─ plain claude = not reached; with .claude split per actor, it reads no repo settings',
    ],
  },
  {
    description: 'the old layout reaches every session in the repo',
    layout: 'old',
    expected: [
      '   ├─ reaches = every claude session in this repo, while the learner is linked',
    ],
  },
];

describe('asTermsHookReachLeaves', () => {
  TEST_CASES.forEach((thisCase, index) =>
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the leaves are rendered', () => {
        then('they name the reach of that layout', () => {
          expect(asTermsHookReachLeaves({ layout: thisCase.layout })).toEqual(
            thisCase.expected,
          );
        });
      });
    }),
  );
});
