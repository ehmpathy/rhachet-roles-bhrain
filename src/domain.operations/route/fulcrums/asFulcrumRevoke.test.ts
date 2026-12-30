import { asFulcrumRevoke } from './asFulcrumRevoke';

describe('asFulcrumRevoke', () => {
  const TEST_CASES: {
    description: string;
    given: string | null | undefined;
    expect: 'one-way' | 'two-way' | null;
  }[] = [
    { description: 'one-way', given: 'one-way', expect: 'one-way' },
    { description: 'two-way', given: 'two-way', expect: 'two-way' },
    { description: 'in any case', given: 'One-Way', expect: 'one-way' },
    { description: 'in backticks', given: '`one-way`', expect: 'one-way' },
    {
      description: 'with more said after it',
      given: 'two-way. a resend cures it',
      expect: 'two-way',
    },
    {
      description: 'the template, as copied',
      given: 'two-way | one-way',
      expect: null,
    },
    {
      description: 'the template, the other way round',
      given: 'one-way | two-way',
      expect: null,
    },
    { description: 'a word that is neither', given: 'no', expect: null },
    { description: 'a blank value', given: null, expect: null },
    { description: 'a key never written', given: undefined, expect: null },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(`${thisCase.description}: ${thisCase.given} → ${thisCase.expect}`, () => {
      expect(asFulcrumRevoke({ raw: thisCase.given })).toEqual(thisCase.expect);
    }),
  );
});
