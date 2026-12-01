import { asInstinctDaemonSpawnsOfHour } from './asInstinctDaemonSpawnsOfHour';

const NOW = '2026-11-28T12:00:00.000Z';

const TEST_CASES = [
  {
    description: 'no ledger holds no spawns',
    given: { ledger: null, now: NOW },
    expect: [],
  },
  {
    description: 'a spawn inside the hour counts',
    given: {
      ledger: { schema: 1, spawnedAt: ['2026-11-28T11:30:00.000Z'] },
      now: NOW,
    },
    expect: ['2026-11-28T11:30:00.000Z'],
  },
  {
    description: 'a spawn exactly one hour back is out of the window',
    given: {
      ledger: { schema: 1, spawnedAt: ['2026-11-28T11:00:00.000Z'] },
      now: NOW,
    },
    expect: [],
  },
  {
    description: 'only the spawns inside the hour are kept, in order',
    given: {
      ledger: {
        schema: 1,
        spawnedAt: [
          '2026-11-28T09:00:00.000Z',
          '2026-11-28T11:01:00.000Z',
          '2026-11-28T11:59:00.000Z',
        ],
      },
      now: NOW,
    },
    expect: ['2026-11-28T11:01:00.000Z', '2026-11-28T11:59:00.000Z'],
  },
];

describe('asInstinctDaemonSpawnsOfHour', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonSpawnsOfHour(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
