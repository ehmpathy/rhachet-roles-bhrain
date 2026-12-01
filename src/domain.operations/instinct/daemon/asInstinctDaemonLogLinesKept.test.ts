import { given, then, when } from 'test-fns';

import { asInstinctDaemonLogLinesKept } from './asInstinctDaemonLogLinesKept';

const NOW = new Date('2026-11-29T12:00:00.000Z');
const HOUR = 3_600_000;

const TEST_CASES: Array<{
  description: string;
  given: { lines: string[]; lastSaidAt: Record<string, string> };
  expect: { kept: string[] };
}> = [
  {
    description: 'a line never said is kept, with its time',
    given: { lines: ['tick: 1 session'], lastSaidAt: {} },
    expect: { kept: ['2026-11-29T12:00:00.000Z tick: 1 session'] },
  },
  {
    description: 'a line said ten minutes ago is held quiet',
    given: {
      lines: ['fault: brain absent'],
      lastSaidAt: { 'fault: brain absent': '2026-11-29T11:50:00.000Z' },
    },
    expect: { kept: [] },
  },
  {
    description: 'a line said over an hour ago is said again',
    given: {
      lines: ['fault: brain absent'],
      lastSaidAt: { 'fault: brain absent': '2026-11-29T10:59:00.000Z' },
    },
    expect: { kept: ['2026-11-29T12:00:00.000Z fault: brain absent'] },
  },
  {
    description: 'a repeat within one batch is kept once',
    given: { lines: ['held: open turn', 'held: open turn'], lastSaidAt: {} },
    expect: { kept: ['2026-11-29T12:00:00.000Z held: open turn'] },
  },
];

describe('asInstinctDaemonLogLinesKept', () => {
  TEST_CASES.map((thisCase, index) =>
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the batch is filtered', () => {
        then('the kept lines match', () => {
          const result = asInstinctDaemonLogLinesKept({
            ...thisCase.given,
            now: NOW,
            quietMs: HOUR,
          });
          expect(result.kept).toEqual(thisCase.expect.kept);
        });
      });
    }),
  );
});
