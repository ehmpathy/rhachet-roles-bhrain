import { asFulcrumConfidence } from './asFulcrumConfidence';

describe('asFulcrumConfidence', () => {
  const TEST_CASES: {
    description: string;
    given: string | null | undefined;
    expect: number | null;
  }[] = [
    { description: 'a percent', given: '70%', expect: 70 },
    { description: 'a percent with a fraction', given: '92.5%', expect: 92.5 },
    { description: 'none at all', given: '0%', expect: 0 },
    { description: 'as sure as can be', given: '100%', expect: 100 },
    { description: 'past all surety', given: '120%', expect: null },
    { description: 'a bare number', given: '70', expect: null },
    { description: 'a fraction of one', given: '0.7', expect: null },
    { description: 'a word', given: 'high', expect: null },
    { description: 'a blank value', given: null, expect: null },
    { description: 'a key never written', given: undefined, expect: null },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(`${thisCase.description}: ${thisCase.given} → ${thisCase.expect}`, () => {
      expect(asFulcrumConfidence({ raw: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
