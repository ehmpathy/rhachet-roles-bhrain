import { asInstinctNudgeEffective } from './asInstinctNudgeEffective';

const TEST_CASES = [
  {
    description: 'a soft entry runs soft, with no reason',
    given: {
      instinct: { nudge: 'soft', replayRate: null },
      isStopHeldBefore: false,
    },
    expect: { nudge: 'soft', reason: null },
  },
  {
    description: 'a hard entry with no replay rate runs soft',
    given: {
      instinct: { nudge: 'hard', replayRate: null },
      isStopHeldBefore: false,
    },
    expect: { nudge: 'soft', reason: 'no replay rate recorded' },
  },
  {
    description: 'a hard entry below the gate runs soft',
    given: {
      instinct: { nudge: 'hard', replayRate: 0.85 },
      isStopHeldBefore: false,
    },
    expect: { nudge: 'soft', reason: 'replay 0.85 is below 0.9' },
  },
  {
    description: 'a hard entry at the gate holds',
    given: {
      instinct: { nudge: 'hard', replayRate: 0.9 },
      isStopHeldBefore: false,
    },
    expect: { nudge: 'hard', reason: null },
  },
  {
    description:
      'a hard entry past the gate runs soft on a stop held once (the loop guard)',
    given: {
      instinct: { nudge: 'hard', replayRate: 0.95 },
      isStopHeldBefore: true,
    },
    expect: { nudge: 'soft', reason: 'this stop was already held once' },
  },
] as const;

describe('asInstinctNudgeEffective', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctNudgeEffective(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
