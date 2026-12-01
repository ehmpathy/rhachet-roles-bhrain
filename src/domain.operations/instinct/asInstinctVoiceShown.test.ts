import { given, then, when } from 'test-fns';

import { asInstinctVoiceShown } from './asInstinctVoiceShown';

const TEST_CASES: {
  description: string;
  replayRate: number | null;
  expect: string;
}[] = [
  {
    description: 'no replay → contradictions only, unmeasured',
    replayRate: null,
    expect: 'contradictions only (replay unmeasured)',
  },
  {
    description: 'a replay below the gate → contradictions only, with the rate',
    replayRate: 0.69,
    expect: 'contradictions only (replay 0.69 is below 0.9)',
  },
  {
    description: 'a replay at the gate → every concern',
    replayRate: 0.9,
    expect: 'every concern (replay 0.9)',
  },
];

describe('asInstinctVoiceShown', () => {
  TEST_CASES.map((thisCase, index) =>
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the voice is shown', () => {
        then('it names the voice for the replay rate', () => {
          expect(
            asInstinctVoiceShown({
              instinct: { replayRate: thisCase.replayRate },
            }),
          ).toEqual(thisCase.expect);
        });
      });
    }),
  );
});
