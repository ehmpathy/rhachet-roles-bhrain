import { isLearnerStateObject } from './isLearnerStateObject';

const TEST_CASES = [
  {
    description: 'a plain object is a state object',
    given: { turn: 0 },
    expect: true,
  },
  { description: 'an empty object is a state object', given: {}, expect: true },
  { description: 'null is drift', given: null, expect: false },
  { description: 'an array is drift', given: [], expect: false },
  { description: 'a string is drift', given: 'turn', expect: false },
];

describe('isLearnerStateObject', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isLearnerStateObject(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
