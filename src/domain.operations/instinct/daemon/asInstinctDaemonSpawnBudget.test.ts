import { given, then, when } from 'test-fns';

import { asInstinctDaemonSpawnBudget } from './asInstinctDaemonSpawnBudget';

const NOW = '2026-11-29T05:00:00.000Z';
const ago = (ms: number): string => new Date(Date.parse(NOW) - ms).toJSON();

describe('asInstinctDaemonSpawnBudget', () => {
  given('[case1] no ledger', () => {
    when('[t0] a spawn is asked', () => {
      then('it is allowed, and the ledger holds it', () => {
        const result = asInstinctDaemonSpawnBudget({
          ledger: null,
          now: NOW,
          perHour: 5,
        });
        expect(result).toEqual({
          allowed: true,
          ledgerNext: { schema: 1, spawnedAt: [NOW] },
        });
      });
    });
  });

  given('[case2] five spawns within the hour', () => {
    when('[t0] a sixth is asked', () => {
      then('it is refused, and the ledger is unchanged', () => {
        const spawnedAt = [1, 2, 3, 4, 5].map((n) => ago(n * 60_000));
        const result = asInstinctDaemonSpawnBudget({
          ledger: { schema: 1, spawnedAt },
          now: NOW,
          perHour: 5,
        });
        expect(result.allowed).toEqual(false);
        expect(result.ledgerNext.spawnedAt).toEqual(spawnedAt);
      });
    });
  });

  given('[case3] five spawns, one older than an hour', () => {
    when('[t0] a sixth is asked', () => {
      then('the old one ages out, and the spawn is allowed', () => {
        const spawnedAt = [
          ago(61 * 60_000),
          ...[1, 2, 3, 4].map((n) => ago(n * 60_000)),
        ];
        const result = asInstinctDaemonSpawnBudget({
          ledger: { schema: 1, spawnedAt },
          now: NOW,
          perHour: 5,
        });
        expect(result.allowed).toEqual(true);
        expect(result.ledgerNext.spawnedAt).toHaveLength(5);
        expect(result.ledgerNext.spawnedAt).not.toContain(spawnedAt[0]);
      });
    });
  });
});
