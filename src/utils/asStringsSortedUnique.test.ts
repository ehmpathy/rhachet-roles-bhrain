import { asStringsSortedUnique } from './asStringsSortedUnique';

const TEST_CASES: Array<{
  description: string;
  lists: string[][];
  expected: string[];
}> = [
  { description: 'no lists, no strings', lists: [], expected: [] },
  {
    description: 'a repeat across lists is kept once',
    lists: [
      ['b', 'a'],
      ['a', 'c'],
    ],
    expected: ['a', 'b', 'c'],
  },
  {
    description: 'a repeat within one list is kept once',
    lists: [['skeptic', 'learner', 'skeptic']],
    expected: ['learner', 'skeptic'],
  },
];

describe('asStringsSortedUnique', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asStringsSortedUnique({ lists: thisCase.lists })).toEqual(
        thisCase.expected,
      );
    }),
  );
});
