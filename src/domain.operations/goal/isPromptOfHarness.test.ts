import { isPromptOfHarness } from './isPromptOfHarness';

const TEST_CASES = [
  {
    description: 'a background task notice → harness',
    given: {
      prompt:
        '<task-notification>\n<task-id>b1</task-id>\n<status>completed</status>\n</task-notification>',
    },
    expect: true,
  },
  {
    description: 'a notice after a blank line → harness',
    given: { prompt: '\n<task-notification><status>failed</status>' },
    expect: true,
  },
  {
    description: 'an order from the human → not harness',
    given: { prompt: 'collect these examples in our test inventory' },
    expect: false,
  },
  {
    description: 'a human order that quotes a notice → not harness',
    given: { prompt: 'why did this fail? <task-notification>' },
    expect: false,
  },
];

describe('isPromptOfHarness', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isPromptOfHarness(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
