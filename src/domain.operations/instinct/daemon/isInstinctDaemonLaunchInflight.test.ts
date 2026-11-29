import { isInstinctDaemonLaunchInflight } from './isInstinctDaemonLaunchInflight';

const NOW = '2026-11-29T12:00:30.000Z';
const STALE_MS = 30_000;

const asLaunch = (launchedAt: string) => ({
  schema: 1,
  version: '0.1.0',
  launchedAt,
});

const TEST_CASES = [
  { description: 'no launch on record', launch: null, expected: false },
  {
    description: 'a launch inside the stale window is in flight',
    launch: asLaunch('2026-11-29T12:00:10.000Z'),
    expected: true,
  },
  {
    description: 'a launch at the window edge is past it',
    launch: asLaunch('2026-11-29T12:00:00.000Z'),
    expected: false,
  },
  {
    description: 'a launch stamped ahead of now reads as no launch',
    launch: asLaunch('2026-11-29T12:01:00.000Z'),
    expected: false,
  },
] as const;

describe('isInstinctDaemonLaunchInflight', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isInstinctDaemonLaunchInflight({
          launch: thisCase.launch,
          now: NOW,
          staleMs: STALE_MS,
        }),
      ).toBe(thisCase.expected);
    }),
  );
});
