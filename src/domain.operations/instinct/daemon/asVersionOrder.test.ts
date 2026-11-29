import { asVersionOrder } from './asVersionOrder';

const TEST_CASES = [
  { description: 'equal', given: { a: '0.44.1', b: '0.44.1' }, expect: 0 },
  {
    description: 'patch below',
    given: { a: '0.44.1', b: '0.44.2' },
    expect: -1,
  },
  {
    description: 'minor above',
    given: { a: '0.45.0', b: '0.44.9' },
    expect: 1,
  },
  {
    description: 'numeric, not lexical',
    given: { a: '0.10.0', b: '0.9.0' },
    expect: 1,
  },
  {
    description: 'short reads as zero',
    given: { a: '1.0', b: '1.0.0' },
    expect: 0,
  },
] as const;

describe('asVersionOrder', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asVersionOrder(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
