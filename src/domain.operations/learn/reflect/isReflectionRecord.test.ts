import { isReflectionRecord } from './isReflectionRecord';

const WHOLE = {
  slug: 'demo',
  about: 'a correction',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: 0,
  depths: [],
  wides: [],
  closedAt: null,
};

const TEST_CASES = [
  { description: 'a whole record', given: WHOLE, expect: true },
  {
    description: 'a closed record',
    given: { ...WHOLE, closedAt: '2026-11-27' },
    expect: true,
  },
  { description: 'an array is drift', given: [], expect: false },
  { description: 'null is drift', given: null, expect: false },
  {
    description: 'a record with no depths is drift',
    given: { ...WHOLE, depths: undefined },
    expect: false,
  },
  {
    description: 'a numeric slug is drift',
    given: { ...WHOLE, slug: 7 },
    expect: false,
  },
];

describe('isReflectionRecord', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isReflectionRecord(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
