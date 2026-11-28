import { asInstinctConcernsVoiced } from './asInstinctConcernsVoiced';

const CONTRADICTION = {
  claim: 'it deploys to prep (record: stage-is-prep)',
  concern: 'record "stage-is-prep" is absent',
};
const JUDGMENT = {
  claim: 'the token expired.',
  concern: 'no read names what showed it',
};

const TEST_CASES = [
  {
    description:
      'no replay recorded: only the recorded contradiction is voiced',
    given: { replayRate: null },
    expect: [CONTRADICTION],
  },
  {
    description: 'a replay below 9 in 10: only the recorded contradiction',
    given: { replayRate: 0.69 },
    expect: [CONTRADICTION],
  },
  {
    description: 'a replay at the gate: every concern is voiced',
    given: { replayRate: 0.9 },
    expect: [CONTRADICTION, JUDGMENT],
  },
] as const;

describe('asInstinctConcernsVoiced', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        asInstinctConcernsVoiced({
          instinct: { replayRate: thisCase.given.replayRate },
          concerns: [CONTRADICTION, JUDGMENT],
          contradictions: [CONTRADICTION],
        }),
      ).toEqual(thisCase.expect);
    }),
  );
});
