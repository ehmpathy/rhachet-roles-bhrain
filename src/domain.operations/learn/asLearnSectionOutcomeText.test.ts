import { asLearnSectionOutcomeText } from './asLearnSectionOutcomeText';

const TEST_CASES = [
  {
    description: 'a section written this call reads as appended and read back',
    given: { outcome: 'appended' as const },
    expect: { output: 'section appended, read back' },
  },
  {
    description:
      'a section found already in place (a crash, then a retry) reads as naught written',
    given: { outcome: 'found' as const },
    expect: { output: 'section already there, naught written' },
  },
];

describe('asLearnSectionOutcomeText', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLearnSectionOutcomeText(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
