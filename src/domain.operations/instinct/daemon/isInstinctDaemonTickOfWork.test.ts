import { isInstinctDaemonTickOfWork } from './isInstinctDaemonTickOfWork';

const TEST_CASES: Array<{
  description: string;
  given: Parameters<typeof isInstinctDaemonTickOfWork>[0];
  expected: boolean;
}> = [
  {
    description: 'a tick with no events did no work',
    given: { tickEvents: [], sayEvents: [] },
    expected: false,
  },
  {
    description: 'an ask that landed is work',
    given: { tickEvents: [{ event: 'asked' }], sayEvents: [] },
    expected: true,
  },
  {
    description: 'a say that was heard is work',
    given: { tickEvents: [], sayEvents: [{ event: 'said' }] },
    expected: true,
  },
  {
    description: 'a fault and an unreached say are not work',
    given: {
      tickEvents: [{ event: 'fault' }],
      sayEvents: [{ event: 'unreached' }],
    },
    expected: false,
  },
];

describe('isInstinctDaemonTickOfWork', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isInstinctDaemonTickOfWork(thisCase.given)).toEqual(
        thisCase.expected,
      );
    }),
  );
});
