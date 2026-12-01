import { isSessionFileOfPrefix } from './isSessionFileOfPrefix';

const TEST_CASES = [
  {
    description: 'a jsonl file with no prefix filter is kept',
    given: { name: 'abc123.jsonl', session: null },
    expect: { output: true },
  },
  {
    description: 'a jsonl file whose id starts with the prefix is kept',
    given: { name: 'abc123.jsonl', session: 'abc' },
    expect: { output: true },
  },
  {
    description: 'a jsonl file whose id lacks the prefix is dropped',
    given: { name: 'abc123.jsonl', session: 'xyz' },
    expect: { output: false },
  },
  {
    description: 'a non-jsonl file is dropped, prefix or no',
    given: { name: 'abc123.json', session: null },
    expect: { output: false },
  },
  {
    description: 'a non-jsonl file with a matched prefix is dropped',
    given: { name: 'abc123.txt', session: 'abc' },
    expect: { output: false },
  },
];

describe('isSessionFileOfPrefix', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isSessionFileOfPrefix(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
