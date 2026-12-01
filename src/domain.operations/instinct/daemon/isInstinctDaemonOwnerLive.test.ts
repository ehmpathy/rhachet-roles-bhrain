import { isInstinctDaemonOwnerLive } from './isInstinctDaemonOwnerLive';

const NOW = '2026-11-29T12:00:00.000Z';
const owner = (heartbeatAt: string) => ({
  schema: 1,
  version: '1.0.0',
  pid: 1,
  heartbeatAt,
  generation: 1,
});

const TEST_CASES = [
  {
    description: 'an absent owner is not live',
    given: { owner: null, now: NOW, staleMs: 10_000 },
    expect: { output: false },
  },
  {
    description: 'a fresh beat is live',
    given: {
      owner: owner('2026-11-29T11:59:55.000Z'),
      now: NOW,
      staleMs: 10_000,
    },
    expect: { output: true },
  },
  {
    description: 'a beat older than the stale bound is not live',
    given: {
      owner: owner('2026-11-29T11:59:00.000Z'),
      now: NOW,
      staleMs: 10_000,
    },
    expect: { output: false },
  },
  {
    description: 'a beat exactly at the stale bound is not live',
    given: {
      owner: owner('2026-11-29T11:59:50.000Z'),
      now: NOW,
      staleMs: 10_000,
    },
    expect: { output: false },
  },
  {
    description: 'a beat with a NaN timestamp is not live',
    given: { owner: owner('not-a-date'), now: NOW, staleMs: 10_000 },
    expect: { output: false },
  },
  {
    description: 'a now with a NaN timestamp is not live',
    given: {
      owner: owner('2026-11-29T11:59:55.000Z'),
      now: 'nope',
      staleMs: 10_000,
    },
    expect: { output: false },
  },
  {
    description: 'a beat from the future (clock skew) reads live',
    given: {
      owner: owner('2026-11-29T12:05:00.000Z'),
      now: NOW,
      staleMs: 10_000,
    },
    expect: { output: true },
  },
];

describe('isInstinctDaemonOwnerLive', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isInstinctDaemonOwnerLive(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
