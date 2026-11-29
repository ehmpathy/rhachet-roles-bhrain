import { given, then, when } from 'test-fns';

import { isInstinctDaemonIdle } from './isInstinctDaemonIdle';

const LAST_WORK_AT = new Date('2026-11-29T12:00:00.000Z');

const TEST_CASES: Array<{
  description: string;
  given: { msSinceWork: number };
  expect: boolean;
}> = [
  {
    description: 'work inside the window: not idle',
    given: { msSinceWork: 59_999 },
    expect: false,
  },
  {
    description: 'exactly the window since work: idle',
    given: { msSinceWork: 60_000 },
    expect: true,
  },
  {
    description: 'past the window: idle',
    given: { msSinceWork: 600_000 },
    expect: true,
  },
];

describe('isInstinctDaemonIdle', () => {
  TEST_CASES.map((thisCase, index) =>
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the idle check runs', () => {
        then('it matches', () => {
          expect(
            isInstinctDaemonIdle({
              now: new Date(
                LAST_WORK_AT.getTime() + thisCase.given.msSinceWork,
              ),
              lastWorkAt: LAST_WORK_AT,
              idleExitMs: 60_000,
            }),
          ).toEqual(thisCase.expect);
        });
      });
    }),
  );
});
