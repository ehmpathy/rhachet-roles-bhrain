import { INSTINCT_HARD_GATE_RATE } from './INSTINCT_HARD_GATE_RATE';
import { isInstinctReplayEarned } from './isInstinctReplayEarned';

const TEST_CASES = [
  { description: 'no replay measured: not earned', given: null, expect: false },
  {
    description: 'below the gate: not earned',
    given: INSTINCT_HARD_GATE_RATE - 0.01,
    expect: false,
  },
  {
    description: 'at the gate: earned, the line is inclusive',
    given: INSTINCT_HARD_GATE_RATE,
    expect: true,
  },
  { description: 'above the gate: earned', given: 1, expect: true },
];

describe('isInstinctReplayEarned', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isInstinctReplayEarned({ instinct: { replayRate: thisCase.given } }),
      ).toEqual(thisCase.expect);
    }),
  );
});
