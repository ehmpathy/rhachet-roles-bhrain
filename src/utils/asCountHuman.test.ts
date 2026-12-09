import { asCountHuman } from './asCountHuman';

const TEST_CASES = [
  { description: 'zero reads as 0', given: 0, expect: '0' },
  { description: 'hundreds carry no separator', given: 999, expect: '999' },
  { description: 'thousands group by comma', given: 12_408, expect: '12,408' },
  {
    description: 'millions group twice',
    given: 1_234_567,
    expect: '1,234,567',
  },
];

describe('asCountHuman', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asCountHuman({ of: thisCase.given })).toEqual(thisCase.expect);
    }),
  );
});
