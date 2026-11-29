import { asInstinctAskIndexAt } from './asInstinctAskIndexAt';

const ASKS = [{ dir: '/trail/d1' }, { dir: '/trail/d2' }, { dir: '/trail/d3' }];

const TEST_CASES = [
  {
    description: 'no --at names the latest ask',
    given: { asks: ASKS, at: null },
    expect: 2,
  },
  {
    description: 'a bare dir name finds its ask',
    given: { asks: ASKS, at: 'd2' },
    expect: 1,
  },
  {
    description: 'a dir path finds its ask by the name alone',
    given: { asks: ASKS, at: '/elsewhere/d1' },
    expect: 0,
  },
  {
    description: 'a name absent from the trail is -1',
    given: { asks: ASKS, at: 'd9' },
    expect: -1,
  },
  {
    description: 'no asks and no --at is -1',
    given: { asks: [], at: null },
    expect: -1,
  },
];

describe('asInstinctAskIndexAt', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctAskIndexAt(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
