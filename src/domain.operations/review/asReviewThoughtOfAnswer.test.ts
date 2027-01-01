import { given, then, when } from 'test-fns';

import { asReviewThoughtOfAnswer } from '@src/domain.operations/review/asReviewThoughtOfAnswer';

const TEST_CASES: {
  description: string;
  given: { answer: object };
  expect: { thought: number | null };
}[] = [
  {
    description: 'a thinker that reports its thought',
    given: { answer: { metrics: { size: { tokens: { thought: 812 } } } } },
    expect: { thought: 812 },
  },
  {
    description: 'a host that reports thought 0 is a zero, never unreported',
    given: { answer: { metrics: { size: { tokens: { thought: 0 } } } } },
    expect: { thought: 0 },
  },
  {
    description: 'a host that does not tell reports null',
    given: { answer: { metrics: { size: { tokens: { thought: null } } } } },
    expect: { thought: null },
  },
  {
    description: 'a brain that declares no thought field at all',
    given: { answer: { metrics: { size: { tokens: { output: 17 } } } } },
    expect: { thought: null },
  },
  {
    description: 'an answer with no metrics',
    given: { answer: {} },
    expect: { thought: null },
  },
  {
    description: 'a thought count that is not a number reads as unreported',
    given: { answer: { metrics: { size: { tokens: { thought: '812' } } } } },
    expect: { thought: null },
  },
];

describe('asReviewThoughtOfAnswer', () => {
  TEST_CASES.forEach((thisCase, index) => {
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] its thought is read', () => {
        then('it reads the count, or null', () => {
          const thought = asReviewThoughtOfAnswer(thisCase.given);
          expect(thought).toEqual(thisCase.expect.thought);
        });
      });
    });
  });
});
