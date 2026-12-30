import { asProofAnswer, type ProofAnswer } from './asProofAnswer';

describe('asProofAnswer', () => {
  const TEST_CASES: {
    given: string | null | undefined;
    expect: Pick<ProofAnswer, 'answer' | 'why'>;
  }[] = [
    { given: 'yes. a cut', expect: { answer: 'yes', why: 'a cut' } },
    { given: 'no, it is rare', expect: { answer: 'no', why: 'it is rare' } },
    { given: 'No — rare', expect: { answer: 'no', why: 'rare' } },
    { given: '`yes`. a cut', expect: { answer: 'yes', why: 'a cut' } },
    { given: '**yes** a cut', expect: { answer: 'yes', why: 'a cut' } },
    { given: '**yes.** a cut', expect: { answer: 'yes', why: 'a cut' } },
    {
      given: 'yes. "its board is free"',
      expect: { answer: 'yes', why: '"its board is free"' },
    },
    {
      given: 'no. `audit.ts` reads both',
      expect: { answer: 'no', why: '`audit.ts` reads both' },
    },
    { given: 'yes. "', expect: { answer: 'yes', why: null } },
    { given: 'yes', expect: { answer: 'yes', why: null } },
    { given: 'yes. <the steps>', expect: { answer: 'yes', why: null } },
    {
      given: 'pass. it is fine',
      expect: { answer: 'unclear', why: 'it is fine' },
    },
    { given: 'none found', expect: { answer: 'unclear', why: 'found' } },
    { given: '?', expect: { answer: 'open', why: null } },
    { given: '', expect: { answer: 'open', why: null } },
    { given: null, expect: { answer: 'open', why: null } },
    { given: undefined, expect: { answer: 'open', why: null } },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(`${JSON.stringify(thisCase.given)} is ${thisCase.expect.answer}, why: ${thisCase.expect.why}`, () => {
      expect(
        asProofAnswer({ key: 'reachable', value: thisCase.given }),
      ).toMatchObject(thisCase.expect);
    }),
  );
});
