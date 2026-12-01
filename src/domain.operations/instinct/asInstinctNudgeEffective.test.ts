import { asInstinctNudgeEffective } from './asInstinctNudgeEffective';

const TEST_CASES = [
  {
    description: 'a soft entry runs soft, with no reason',
    given: {
      instinct: { nudge: 'soft', replayRate: null },
    },
    expect: { nudge: 'soft', reason: null },
  },
  {
    description: 'a hard entry with no replay rate runs soft',
    given: {
      instinct: { nudge: 'hard', replayRate: null },
    },
    expect: { nudge: 'soft', reason: 'no replay rate recorded' },
  },
  {
    description: 'a hard entry below the gate runs soft',
    given: {
      instinct: { nudge: 'hard', replayRate: 0.85 },
    },
    expect: { nudge: 'soft', reason: 'replay 0.85 is below 0.9' },
  },
  {
    description: 'a hard entry at the gate holds',
    given: {
      instinct: { nudge: 'hard', replayRate: 0.9 },
    },
    expect: { nudge: 'hard', reason: null },
  },
] as const;

describe('asInstinctNudgeEffective', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctNudgeEffective(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
