import { given, then, when } from 'test-fns';

import { isReviewAnswerThoughtless } from '@src/domain.operations/review/isReviewAnswerThoughtless';

const TEST_CASES = [
  {
    description: 'an empty verdict with 0 thought is thoughtless',
    given: { output: { blockers: [], nitpicks: [] }, thought: 0 },
    expect: true,
  },
  {
    description: 'an empty verdict with thought is not',
    given: { output: { blockers: [], nitpicks: [] }, thought: 900 },
    expect: false,
  },
  {
    description: 'an unreported thought is never zero',
    given: { output: { blockers: [], nitpicks: [] }, thought: null },
    expect: false,
  },
  {
    description: 'a named blocker with 0 thought is kept',
    given: { output: { blockers: ['x'], nitpicks: [] }, thought: 0 },
    expect: false,
  },
  {
    description: 'a named nitpick with 0 thought is kept',
    given: { output: { blockers: [], nitpicks: ['x'] }, thought: 0 },
    expect: false,
  },
];

describe('isReviewAnswerThoughtless', () => {
  TEST_CASES.forEach((thisCase, index) => {
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the answer is judged', () => {
        then('it is judged as expected', () => {
          expect(isReviewAnswerThoughtless(thisCase.given)).toEqual(
            thisCase.expect,
          );
        });
      });
    });
  });
});
