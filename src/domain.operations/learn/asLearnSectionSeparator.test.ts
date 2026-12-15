import { asLearnSectionSeparator } from './asLearnSectionSeparator';

const TEST_CASES = [
  {
    description: 'an empty file owes naught',
    given: { before: '' },
    expect: { output: '' },
  },
  {
    description: 'a file that ends in a blank line owes naught',
    given: { before: '# notes\n\n' },
    expect: { output: '' },
  },
  {
    description: 'a file that ends in one newline owes one more',
    given: { before: '# notes\n' },
    expect: { output: '\n' },
  },
  {
    description: 'a file with no final newline owes two',
    given: { before: '# notes' },
    expect: { output: '\n\n' },
  },
];

describe('asLearnSectionSeparator', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLearnSectionSeparator(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
