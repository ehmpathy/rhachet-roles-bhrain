import { isInstinctDaemonDoorbellDelivery } from './isInstinctDaemonDoorbellDelivery';

const TEST_CASES: {
  description: string;
  given: Parameters<typeof isInstinctDaemonDoorbellDelivery>[0];
  expect: boolean;
}[] = [
  {
    description: 'a fresh stop delivers',
    given: { when: 'hook.onStop', isStopHeldBefore: false },
    expect: true,
  },
  {
    description:
      'a stop already held this turn only watches: a stop holds at most once',
    given: { when: 'hook.onStop', isStopHeldBefore: true },
    expect: false,
  },
  {
    description: 'a boot press only watches',
    given: { when: 'hook.onBoot', isStopHeldBefore: false },
    expect: false,
  },
];

describe('isInstinctDaemonDoorbellDelivery', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isInstinctDaemonDoorbellDelivery(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
