import { isWalkRecord } from './isWalkRecord';

const WHOLE = {
  id: 'v2026_11_27.1',
  openedAt: '2026-11-27',
  openedTurn: 0,
  lastPromptedAt: '2026-11-27',
  stalls: 0,
  stops: [],
  captured: null,
  closedAt: null,
};

const TEST_CASES = [
  { description: 'a whole record', given: WHOLE, expect: true },
  {
    description: 'a closed record',
    given: { ...WHOLE, closedAt: '2026-11-27' },
    expect: true,
  },
  { description: 'a string is drift', given: 'walk', expect: false },
  {
    description: 'a record with no stops is drift',
    given: { ...WHOLE, stops: undefined },
    expect: false,
  },
  {
    description: 'a string turn is drift',
    given: { ...WHOLE, openedTurn: '0' },
    expect: false,
  },
];

describe('isWalkRecord', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isWalkRecord(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
